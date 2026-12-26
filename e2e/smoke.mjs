/**
 * Browser smoke test. Drives the real site in Microsoft Edge through playwright-core.
 *
 *   npm run build && npm run preview      # terminal 1
 *   npm run e2e                           # terminal 2   (BASE_URL overrides the address)
 *
 * It checks the journeys that matter to a visitor, scans every main route with axe
 * (WCAG 2.1 A and AA) and saves screenshots to e2e/out/ for a visual review.
 */
import { chromium } from 'playwright-core'
import { mkdir } from 'node:fs/promises'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const BASE = (process.env.BASE_URL ?? 'http://127.0.0.1:4173').replace(/\/$/, '')
await mkdir('e2e/out', { recursive: true })

let failures = 0
const check = (name, ok, detail = '') => {
  if (!ok) failures++
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '   ' + detail : ''}`)
}

const browser = await chromium.launch({
  channel: 'msedge',
  headless: true,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
})

async function open(path, { theme = 'dark', width = 1440, height = 900, locale = 'en-US', reducedMotion = 'no-preference', touch = false } = {}) {
  const context = await browser.newContext({ viewport: { width, height }, colorScheme: theme, locale, reducedMotion, hasTouch: touch, isMobile: touch })
  await context.addInitScript(
    ([t, l]) => {
      try {
        localStorage.setItem('theme', t)
        if (!localStorage.getItem('lang')) localStorage.setItem('lang', l)
      } catch {
        /* ignore */
      }
    },
    [theme, path.startsWith('/es') ? 'es' : 'en'],
  )
  const page = await context.newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(String(e)))
  page.on('console', (m) => {
    if (m.type() !== 'error') return
    // The GitHub API allows 60 requests an hour per IP and every fresh context asks again. When it
    // says no, the site shows its snapshot (src/lib/github.ts), so that refusal is not a site error.
    if (m.location().url.startsWith('https://api.github.com/')) return
    errors.push(m.text())
  })
  await page.goto(BASE + path, { waitUntil: 'networkidle' })
  return { page, context, errors }
}

const scrollTop = (page, selector) =>
  page.evaluate((s) => document.querySelector(s)?.getBoundingClientRect().top ?? 9999, selector)

// ---------------------------------------------------------------- home
{
  const { page, context, errors } = await open('/')
  check('home: title', (await page.title()).includes('Maximiliano Cocito'))
  check('home: h1', (await page.locator('h1').first().innerText()).replace(/\s+/g, ' ').trim() === 'Maximiliano Cocito')

  await page.waitForTimeout(1500)
  await page.screenshot({ path: 'e2e/out/home-dark-hero.png' })

  // The final project chapter loads three.js only when it gets close.
  await page.evaluate(() => document.getElementById('lockit')?.scrollIntoView())
  await page.waitForSelector('.stage[data-status="ready"]', { timeout: 45000 }).then(
    () => check('lockit: 3D scene ready', true),
    async () => check('lockit: 3D scene ready', false, 'status=' + (await page.evaluate(() => document.querySelector('.stage')?.dataset.status))),
  )
  await page.waitForTimeout(2500)
  await page.screenshot({ path: 'e2e/out/home-dark-lockit.png' })

  // nav links scroll to sections
  for (const [name, id] of [['About', 'about'], ['Final project', 'lockit'], ['Work', 'work'], ['Track record', 'record'], ['Contact', 'contact']]) {
    await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name }).click()
    await page.waitForTimeout(2200)
    const top = await scrollTop(page, `#${id}`)
    check(`nav: ${name} scrolls to #${id}`, top > -120 && top < 220, `top=${Math.round(top)}`)
  }

  // theme toggle
  const before = await page.evaluate(() => document.documentElement.dataset.theme)
  await page.getByRole('button', { name: /Switch to (light|dark) theme/ }).click()
  await page.waitForTimeout(1200)
  const after = await page.evaluate(() => document.documentElement.dataset.theme)
  check('theme: toggles', before !== after, `${before} -> ${after}`)

  // Every toolbox group is on the page at once: nothing hides behind a tab.
  const groups = await page.locator('.spec__row').count()
  const tabs = await page.locator('#toolbox [role="tab"]').count()
  check('toolbox: every group is visible', groups >= 9 && tabs === 0, `groups=${groups} tabs=${tabs}`)

  // The featured grid: thirteen cards in the order of the design, each one a link to its case.
  const featured = await page.evaluate(() => [...document.querySelectorAll('.feat a')].map((a) => new URL(a.href).pathname))
  const order = ['susi', 'faro', 'cheprecio', 'climax', 'michicho', 'carpincho', 'eden', 'auctions', 'dataleak', 'cuentas-claras', 'voltcare', 'deployflow', 'eike']
  check('work: thirteen featured cards in order', featured.join() === order.map((s) => `/work/${s}`).join(), featured.join(','))

  // doors can be opened without a mouse (dev server exposes the scene)
  await page.evaluate(() => {
    const el = document.getElementById('lockit')
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY, behavior: 'instant' })
  })
  await page.waitForTimeout(800)
  const hasHook = await page.evaluate(() => !!window.__locker)
  if (hasHook) {
    await page.getByRole('button', { name: /Open or close the bottom door/ }).evaluate((el) => el.click())
    await page.waitForTimeout(1600)
    const open = await page.evaluate(() => window.__locker.doors.get('large').amount)
    check('locker: keyboard button opens the bottom door', open > 0.5, `amount=${open.toFixed(2)}`)
  } else {
    console.log('SKIP  locker door check (production build has no debug hook)')
  }

  check('home: no console errors', errors.length === 0, errors.slice(0, 2).join(' | '))
  await context.close()
}

// ---------------------------------------------------------------- command palette and routes
{
  const { page, context, errors } = await open('/')
  await page.waitForTimeout(1500)
  await page.keyboard.press('Control+K')
  await page.getByRole('combobox').waitFor({ timeout: 5000 })
  await page.screenshot({ path: 'e2e/out/palette.png' })
  await page.getByRole('combobox').fill('lockit')
  await page.keyboard.press('Enter')
  await page.waitForURL('**/work/lockit', { timeout: 8000 }).then(
    () => check('palette: search + enter opens the LockIT! case', true),
    () => check('palette: search + enter opens the LockIT! case', false),
  )
  await page.waitForTimeout(1800)
  check('case: h1 is the project title', (await page.locator('h1').first().innerText()).includes('LockIT!'))
  await page.screenshot({ path: 'e2e/out/case-lockit.png' })

  await page.getByRole('link', { name: 'All projects' }).click()
  await page.waitForURL(`${BASE}/#work`, { timeout: 8000 }).catch(() => undefined)
  await page.waitForTimeout(2200)
  check('case: back link returns to the work section', new URL(page.url()).pathname === '/')

  await page.goto(BASE + '/work/does-not-exist', { waitUntil: 'networkidle' })
  check('404: shows a not found page', (await page.locator('h1').first().innerText()).toLowerCase().includes('not found'))
  check('routes: no console errors', errors.length === 0, errors.slice(0, 2).join(' | '))
  await context.close()
}

// ---------------------------------------------------------------- one HTML file per address (production build only)
{
  const context = await browser.newContext()
  const raw = async (path) => (await context.request.get(BASE + path)).text()
  const home = await raw('/')
  if (home.includes('/src/main.tsx')) {
    console.log('SKIP  route pages (the dev server serves one index.html for every address)')
  } else {
    const es = await raw('/es/')
    check('route pages: /es/ is served in Spanish before any script runs', es.includes('<html lang="es"') && es.includes('<title>Maximiliano Cocito | Desarrollador'))
    const faro = await raw('/work/faro')
    check('route pages: a case has its own title and description', faro.includes('<title>Faro | Maximiliano Cocito</title>') && faro.includes('An uptime monitor'))
    const esCase = await raw('/es/work/crowdwisdom')
    check('route pages: a Spanish case is in Spanish', esCase.includes('<html lang="es"') && esCase.includes('Cinco servicios en contenedores'))
    const missing = await raw('/work/does-not-exist')
    check('route pages: an unknown address still gets the app', missing.includes('<div id="root">'))
  }
  await context.close()
}

// ---------------------------------------------------------------- Spanish
{
  const { page, context, errors } = await open('/es/', { locale: 'es-AR' })
  await page.waitForTimeout(1500)
  check('es: html lang', (await page.evaluate(() => document.documentElement.lang)) === 'es')
  check('es: hero copy is Spanish', (await page.locator('.hero__lead').innerText()).startsWith('Construyo'))
  await page.screenshot({ path: 'e2e/out/home-es.png' })
  await page.getByRole('button', { name: 'Switch to English' }).click()
  await page.waitForURL(`${BASE}/`, { timeout: 8000 }).then(
    () => check('es: language switch returns to /', true),
    () => check('es: language switch returns to /', false, page.url()),
  )
  check('es: no console errors', errors.length === 0, errors.slice(0, 2).join(' | '))
  await context.close()
}

// ---------------------------------------------------------------- language switch
{
  // Everything a person reads or hears on the page.
  const texts = (page) =>
    page.evaluate(() => {
      const out = new Set()
      const add = (s) => /\p{L}{2}/u.test(s) && out.add(s.replace(/\s+/g, ' ').trim())
      for (const e of document.querySelectorAll('body *')) {
        if (e.tagName === 'SCRIPT' || e.tagName === 'STYLE') continue
        for (const a of ['aria-label', 'alt', 'title', 'placeholder']) if (e.hasAttribute(a)) add(e.getAttribute(a))
        for (const c of e.childNodes) if (c.nodeType === 3) add(c.data)
        if (/^H[1-3]$/.test(e.tagName)) add(e.textContent)
      }
      return [...out]
    })
  const settle = async (page, use) => {
    await page.waitForSelector('main h1, main h2')
    await page.waitForTimeout(1200)
    if (use) await page.locator(use).click()
  }
  const invalid = '.dfl__sends button:last-child'
  for (const [path, use] of [['/'], ['/work/deployflow', invalid], ['/work/gis-viewer'], ['/work/c45']]) {
    const seen = {}
    const after = {}
    let problems = []
    await Promise.all(
      ['en', 'es'].map(async (lang) => {
        const { page, context, errors } = await open(lang === 'es' ? `/es${path}` : path)
        await settle(page, use)
        seen[lang] = await texts(page)
        await page.locator('.nav button[lang]').first().click()
        await page.waitForFunction((l) => document.documentElement.lang !== l, lang)
        await page.waitForTimeout(500)
        after[lang === 'en' ? 'es' : 'en'] = await texts(page)
        problems = problems.concat(errors)
        await context.close()
      }),
    )
    for (const [lang, other] of [['es', 'en'], ['en', 'es']]) {
      const left = after[lang].filter((s) => seen[other].includes(s) && !seen[lang].includes(s))
      check(`language: switching ${path} to ${lang} leaves nothing in ${other}`, left.length === 0 && problems.length === 0, [...left, ...problems].slice(0, 4).join(' | '))
    }
  }
  // Someone who chose Spanish on an English browser comes back to the bare address.
  const { page, context } = await open('/es/')
  await page.goto(`${BASE}/`, { waitUntil: 'networkidle' })
  await page.waitForTimeout(400)
  check('language: the choice is remembered on the next visit', page.url() === `${BASE}/es/`, page.url())
  await context.close()
}

// ---------------------------------------------------------------- reduced motion
{
  const { page, context, errors } = await open('/', { reducedMotion: 'reduce' })
  await page.waitForTimeout(2000)
  const hidden = await page.evaluate(() => [...document.querySelectorAll('[data-reveal]')].filter((e) => getComputedStyle(e).visibility === 'hidden').length)
  check('reduced motion: every headline is visible', hidden === 0, `hidden=${hidden}`)
  const smooth = await page.evaluate(() => document.documentElement.classList.contains('lenis'))
  check('reduced motion: smooth scrolling is off', !smooth)
  // With reduced motion every preview sits still on its last frame, and none of them is empty.
  await page.evaluate(() => document.getElementById('work')?.scrollIntoView())
  await page.waitForTimeout(800)
  const minis = await page.evaluate(() => {
    const all = [...document.querySelectorAll('.mini')]
    const running = document.getAnimations().filter((a) => a.effect?.target?.closest?.('.mini')).length
    return { count: all.length, empty: all.filter((m) => m.getBoundingClientRect().height < 40).length, running }
  })
  check('reduced motion: minis show their final frame', minis.count === 13 && minis.empty === 0 && minis.running === 0, JSON.stringify(minis))
  await page.screenshot({ path: 'e2e/out/home-reduced-motion.png' })
  check('reduced motion: no console errors', errors.length === 0, errors.slice(0, 2).join(' | '))
  await context.close()
}

// ---------------------------------------------------------------- print (saves e2e/out/print.pdf for a visual review)
{
  const { page, context, errors } = await open('/', { theme: 'light' })
  await page.waitForTimeout(1500)
  await page.emulateMedia({ media: 'print' })
  const state = await page.evaluate(() => ({
    nav: getComputedStyle(document.querySelector('.nav')).display,
    pin: getComputedStyle(document.querySelector('.stage__pin')).display,
    steps: [...document.querySelectorAll('.step__title')].filter((e) => e.getBoundingClientRect().height > 0).length,
  }))
  check('print: navigation and the 3D stage are hidden', state.nav === 'none' && state.pin === 'none', JSON.stringify(state))
  check('print: all six story steps are printed', state.steps === 6, `steps=${state.steps}`)
  await page.pdf({ path: 'e2e/out/print.pdf', format: 'A4', printBackground: true })
  check('print: no console errors', errors.length === 0, errors.slice(0, 2).join(' | '))
  await context.close()
}

// ---------------------------------------------------------------- interactive pieces
// Mirrors FEATURED_ORDER in src/content/projects.ts, plus LockIT!, which has its own chapter, and
// the two of the index that have a piece.
const PIECE_CASES = ['susi', 'faro', 'cheprecio', 'climax', 'michicho', 'carpincho', 'eden', 'auctions', 'dataleak', 'cuentas-claras', 'voltcare', 'deployflow', 'eike', 'lockit', 'crowdwisdom', 'la-fabiana']
{
  const missing = []
  const noisy = []
  for (const slug of PIECE_CASES) {
    const { page, context, errors } = await open(`/work/${slug}`)
    const found = await page.waitForSelector('[data-piece]', { timeout: 8000 }).then(
      () => true,
      () => false,
    )
    await page.waitForTimeout(600)
    if (!found) missing.push(slug)
    if (errors.length) noisy.push(`${slug}: ${errors[0]}`)
    await context.close()
  }
  check('pieces: every featured case renders its piece', missing.length === 0, missing.join(', '))
  check('pieces: no console errors on the cases', noisy.length === 0, noisy.slice(0, 2).join(' | '))
}
{
  const { page, context, errors } = await open('/work/carpincho')
  await page.waitForSelector('.cli__input')
  const lines = () => page.locator('.cli__log li').count()
  const before = await lines()
  await page.fill('.cli__input', 'SET a 1')
  await page.press('.cli__input', 'Enter')
  await page.waitForTimeout(300)
  const after = await lines()
  await page.getByRole('button', { name: 'Cambiar a español' }).click()
  await page.waitForTimeout(800)
  const es = await page.locator('[data-piece]').count()
  await page.getByRole('button', { name: 'Switch to English' }).click()
  await page.waitForTimeout(800)
  const back = await lines()
  const sets = await page.locator('.cli__log li', { hasText: 'SET a 1' }).count()
  const state = { before, after, es, back, sets }
  check(
    'pieces survive a language switch',
    after === before + 1 && es === 1 && back <= after && sets <= 1 && errors.length === 0,
    JSON.stringify(state) + (errors.length ? ' ' + errors[0] : ''),
  )
  await context.close()
}

// The pieces of December: a dog that walks when the vet confirms, a shelter where two phones clash, a queue
// without internet, a plan for the debts and what a product costs per year.
{
  const { page, context, errors } = await open('/es/work/michicho')
  await page.waitForSelector('.mc')
  const press = (name) => page.locator('.mc').getByRole('button', { name, exact: true }).first().click()
  const left = async () => (await page.locator('.mc__totals [data-left] dd').innerText()).trim()
  const at = () => page.locator('.mc__walker').evaluate((el) => el.style.getPropertyValue('--p'))
  const start = { left: await left(), at: await at() }
  await press('Ya transferí $75.000')
  const sent = { left: await left(), at: await at(), waiting: await page.locator('.mc__waiting').innerText() }
  await press('No la encuentro')
  const lost = { left: await left(), at: await at() }
  await press('$125.000')
  await press('Ya transferí $125.000')
  await press('Ya transferí $100.000')
  const enough = await page.locator('.mc__send').isDisabled()
  await press('Sí, llegó')
  await press('Sí, llegó')
  const home = { left: await left(), at: await at(), text: (await page.locator('.mc__left').innerText()).trim() }
  check(
    'michicho: the dog only walks when the vet confirms the money',
    start.left === '$225.000' && start.at === '0.39' && sent.left === start.left && sent.at === start.at && sent.waiting.includes('$75.000') &&
      lost.left === start.left && enough && home.left === '$0' && home.at === '1' && /^¡Llegó!/.test(home.text) && errors.length === 0,
    JSON.stringify({ start, sent, lost, enough, home }),
  )
  await context.close()
}
{
  const { page, context, errors } = await open('/es/work/eden')
  await page.waitForSelector('.ed')
  const press = (name) => page.locator('.ed').getByRole('button', { name }).click()
  const state = (value) => page.waitForSelector(`.ed__canoe[data-state="${value}"]`, { timeout: 6000 })
  const families = () => page.locator('.ed__families li').evaluateAll((all) => all.map((li) => [...li.children].map((c) => c.textContent).join(' ')))
  await press(/Llega una familia/)
  await state('moored')
  const first = await families()
  await press('Cortar la señal')
  await press(/Llega una familia/)
  const cut = { seen: await families(), canoe: (await page.locator('.ed__canoe p').innerText()).replace(/\s+/g, ' ') }
  await press('Que vuelva la señal')
  await state('moored')
  const notice = (await page.locator('.ed__notice p').innerText()).trim()
  const back = await families()
  await press('Buscarle otra carpa')
  await state('moored')
  const found = (await families()).find((f) => f.startsWith('Gauna'))
  check(
    'eden: a family that loses its tent to another phone stays registered and gets another one',
    first.join() === 'Aquino 3 Carpa 2,Ojeda 4 Carpa 1' && cut.seen.includes('Paredes 4 Carpa 5') && !cut.seen.some((f) => f.startsWith('Gauna')) &&
      cut.canoe === 'Sin señal Cargas guardadas en este celular: 1' && notice === 'La familia Gauna quedó sin plaza: Carpa 5 se ocupó desde otro celular.' &&
      back.includes('Gauna 3 sin plaza') && found === 'Gauna 3 Carpa 4' && errors.length === 0,
    JSON.stringify({ first, cut, notice, back, found }),
  )
  await context.close()
}
{
  const { page, context, errors } = await open('/es/work/eike')
  await page.waitForSelector('.ek')
  const press = (name) => page.locator('.ek').getByRole('button', { name, exact: true }).click()
  const numbers = () => page.locator('.ek__list li b').allTextContents()
  const text = async (selector) => (await page.locator(selector).innerText()).trim()
  await press('Cortar internet')
  await press('Anotar')
  await press('Anotar')
  await press('Siguiente')
  await page.waitForTimeout(900)
  const cut = { list: await numbers(), status: await text('.ek__status'), inside: await text('.ek__inside b'), outside: await text('.ek__number') }
  await press('Que vuelva internet')
  await page.waitForFunction(() => document.querySelector('.ek__status')?.dataset.status === 'saved', null, { timeout: 5000 }).catch(() => {})
  const back = { list: await numbers(), inside: await text('.ek__inside b'), outside: await text('.ek__number') }
  check(
    'eike: the list goes on without internet and the page catches up later',
    cut.list.join() === '2,3,6' && cut.status === 'Sin internet, 3 sin enviar' && cut.inside === '1' && cut.outside === '-' &&
      back.list.join() === '2,3,6' && back.inside === '1' && back.outside === '1' && errors.length === 0,
    JSON.stringify({ cut, back }),
  )
  await context.close()
}
{
  const { page, context, errors } = await open('/es/work/cuentas-claras')
  await page.waitForSelector('.cc')
  const answer = async () => (await page.locator('.cc__answer').innerText()).replace(/\s+/g, ' ')
  const first = await answer()
  await page.locator('.cc input[type="range"]').fill('320000')
  const faster = await answer()
  await page.locator('.cc').getByRole('button', { name: 'La más chica' }).click()
  const snowball = await answer()
  check(
    'cuentas claras: the plan answers with the figures of the app',
    /^9 meses.*\$ 226\.316.*cuesta \$ 27\.214 más/.test(first) && /^3 meses.*\$ 40\.208/.test(faster) && /ahorra \$ 15\.561/.test(snowball) && errors.length === 0,
    JSON.stringify({ first, faster, snowball }),
  )
  await context.close()
}
{
  const { page, context, errors } = await open('/es/work/cheprecio')
  await page.waitForSelector('.cp')
  const verdicts = async () => (await page.locator('.cp__verdict').allInnerTexts()).map((t) => t.trim()).join(', ')
  const before = await verdicts()
  await page.locator('.cp__option').nth(1).locator('input[type="range"]').nth(1).fill('5')
  const after = await verdicts()
  const line = await page.locator('.cp__line').innerText()
  await page.locator('.cp').getByRole('button', { name: 'Jabón líquido' }).click()
  const litre = await page.locator('.cp__result').first().innerText()
  check(
    'cheprecio: a shorter life turns the verdict around',
    before === 'Está bien, Te conviene' && after === 'Está bien, Hay mejores opciones' && line.startsWith('El modelo A') && /por litro/.test(litre) && errors.length === 0,
    JSON.stringify({ before, after, line, litre }),
  )
  await context.close()
}

// ---------------------------------------------------------------- no horizontal overflow on a phone
{
  const wide = []
  for (const slug of PIECE_CASES) {
    const { page, context } = await open(`/work/${slug}`, { width: 375, height: 812 })
    await page.waitForTimeout(1000)
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    if (overflow > 1) wide.push(`${slug}=${overflow}`)
    await context.close()
  }
  check('mobile: no horizontal scroll on every featured case', wide.length === 0, wide.join(', '))
}
for (const path of ['/', '/es/', '/work/lockit', '/work/crowdwisdom', '/work/c45', '/work/faro', '/work/carpincho']) {
  const { page, context } = await open(path, { width: 390, height: 844 })
  await page.waitForTimeout(1200)
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  check(`mobile: no horizontal scroll on ${path}`, overflow <= 1, `overflow=${overflow}`)
  if (path === '/') await page.screenshot({ path: 'e2e/out/mobile-home.png' })
  await context.close()
}

// The whole page follows the width of the window on computers: a laptop gets it one step smaller.
for (const [label, size, root] of [
  ['laptop', { width: 1280, height: 640 }, 14.4],
  ['Full HD at 125%', { width: 1536, height: 730 }, 14.4],
  ['wide screen', { width: 1920, height: 950 }, 16],
  ['phone', { width: 390, height: 844, touch: true }, 16],
]) {
  const { page, context } = await open('/es/', size)
  const got = await page.evaluate(() => {
    const bar = document.querySelector('.nav__inner, .nav').getBoundingClientRect()
    const out = [...document.querySelectorAll('.nav a, .nav button')].filter((el) => el.checkVisibility()).filter((el) => el.getBoundingClientRect().right > bar.right + 1)
    return { root: parseFloat(getComputedStyle(document.documentElement).fontSize), over: document.documentElement.scrollWidth - innerWidth, out: out.length }
  })
  check(`scale: ${label}`, Math.abs(got.root - root) < 0.05 && got.over <= 1 && got.out === 0, JSON.stringify(got))
  await context.close()
}

// The menu link to the final project leaves the whole chapter in view, with nothing over its links.
for (const size of [{ width: 1280, height: 640 }, { width: 1536, height: 730 }, { width: 1440, height: 900 }]) {
  const { page, context } = await open('/es/', size)
  await page.locator('.nav a', { hasText: 'Proyecto final' }).first().click()
  await page.waitForTimeout(3000)
  const got = await page.evaluate(() => {
    const name = document.querySelector('.stage__title')
    const box = name.getBoundingClientRect()
    return {
      top: Math.round(document.querySelector('#lockit').getBoundingClientRect().top),
      links: Math.round(document.querySelector('.lockit__actions').getBoundingClientRect().bottom),
      // The capitals start a tenth of the font size below the top of the box.
      name: Math.round(box.top + parseFloat(getComputedStyle(name).fontSize) * 0.1),
    }
  })
  check(`lockit: the link shows it whole at ${size.width}x${size.height}`, Math.abs(got.top) <= 4 && got.links <= got.name, JSON.stringify(got))
  await context.close()
}

// The way into LockIT! stands out and never leaves the chapter: one orange button at a time.
for (const [name, size, sel] of [['laptop', { width: 1536, height: 730 }, '.stage__open'], ['phone', { width: 390, height: 844, touch: true }, '.story__end .btn']]) {
  const { page, context } = await open('/es/', size)
  await page.waitForSelector('.lockit__actions')
  const at = async (selector) => {
    await page.evaluate((s) => document.querySelector(s).scrollIntoView({ block: 'center' }), selector)
    // The 3D scene may still be loading, so wait for the step to begin instead of a fixed time.
    if (selector.startsWith('.step')) await page.waitForSelector('.stage[data-story="true"]', { timeout: 5000 }).catch(() => {})
    await page.waitForTimeout(900)
    return page.evaluate(() => {
      const shown = [...document.querySelectorAll('#lockit a[href="/es/work/lockit"]')].filter((a) => {
        const r = a.getBoundingClientRect()
        return r.width > 0 && getComputedStyle(a).visibility === 'visible' && r.top >= 0 && r.bottom <= innerHeight
      })
      const cards = [...document.querySelectorAll('.step__card, .stage__toast')].map((e) => e.getBoundingClientRect())
      const r = shown[0]?.getBoundingClientRect()
      return {
        n: shown.length,
        color: shown[0] && getComputedStyle(shown[0]).backgroundColor,
        width: Math.round(((r?.width ?? 0) / innerWidth) * 100),
        over: !!r && cards.some((c) => c.width > 0 && c.left < r.right && c.right > r.left && c.top < r.bottom && c.bottom > r.top),
      }
    })
  }
  const orange = (s) => s.n === 1 && s.color === 'rgb(255, 135, 25)' && !s.over
  const start = await at('.lockit__actions')
  const steps = name === 'laptop' ? [await at('.step:nth-of-type(1)'), await at('.step:nth-of-type(3)'), await at('.step:nth-of-type(6)')] : []
  const end = await at('.story__end')
  const wide = name === 'laptop' || (start.width > 75 && end.width > 75)
  check(`lockit (${name}): one orange button all along the chapter`, [start, ...steps, end].every(orange) && wide, JSON.stringify({ start, steps, end }))
  await page.locator(sel).click()
  await page.waitForURL('**/es/work/lockit', { timeout: 8000 }).then(
    () => check(`lockit (${name}): the button opens the case`, true),
    () => check(`lockit (${name}): the button opens the case`, false, page.url()),
  )
  await context.close()
}

// On a laptop the link to Contact already shows where to write.
{
  const { page, context } = await open('/es/', { width: 1536, height: 730 })
  await page.locator('.nav__link', { hasText: 'Contacto' }).click()
  await page.waitForTimeout(3500)
  const got = await page.evaluate(() => ({ email: Math.round(document.querySelector('#contact-email').getBoundingClientRect().bottom), height: innerHeight }))
  check('contact: the link shows the first fields on a laptop', got.email < got.height, JSON.stringify(got))
  await context.close()
}

// The hero: the portrait first, then the event photos, with the display saying what each one is.
{
  const { page, context } = await open('/es/', { width: 1536, height: 730 })
  const now = () =>
    page.evaluate(() => ({
      photo: [...document.querySelectorAll('.hero__photo')].findIndex((el) => el.dataset.layer === 'on'),
      says: document.querySelector('.hero__plate').innerText.replace(/\s+/g, ' '),
    }))
  const first = await now()
  check('hero: opens on the portrait', first.photo === -1 && /resistencia/i.test(first.says), JSON.stringify(first))
  const turned = await page.waitForSelector('.hero__photo[data-layer="on"]', { timeout: 20000 }).then(() => true, () => false)
  await page.waitForTimeout(1200)
  const second = await now()
  check('hero: an event photo takes over and the display names it', turned && second.photo === 0 && /huawei/i.test(second.says), JSON.stringify(second))
  await page.locator('.hero__turns').click()
  await page.waitForTimeout(6500)
  check('hero: the button holds the photo', (await now()).photo === 0)
  await page.locator('.hero__turns').click()
  await page.waitForFunction(() => document.querySelectorAll('.hero__photo')[1]?.dataset.layer === 'on', null, { timeout: 4000 }).then(
    () => check('hero: and it goes on at once when asked', true),
    () => check('hero: and it goes on at once when asked', false),
  )
  await page.evaluate(() => window.scrollTo({ top: 3000, behavior: 'instant' }))
  await page.waitForTimeout(500)
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
  await page.waitForTimeout(500)
  check('hero: whoever comes back finds the portrait', (await now()).photo === -1)
  await context.close()
}
{
  const { page, context } = await open('/', { reducedMotion: 'reduce' })
  await page.waitForTimeout(9000)
  check('hero: with reduced motion the portrait stays', (await page.locator('.hero__photo[data-layer="on"]').count()) === 0)
  await page.locator('.hero__turns').click()
  check('hero: and the button still shows the other photos', await page.waitForSelector('.hero__photo[data-layer="on"]', { timeout: 8000 }).then(() => true, () => false))
  await context.close()
}

// The folders of the track record: every tab brings its own to the front, whole and readable.
const onTop = (page, selector) =>
  page.evaluate((selector) => {
    const el = document.querySelector(selector)
    const box = el.getBoundingClientRect()
    const hit = document.elementFromPoint(box.left + Math.min(20, box.width / 2), box.top + box.height / 2)
    return Boolean(hit && (el === hit || el.contains(hit) || hit.contains(el)) && hit.closest('.folder') === el.closest('.folder'))
  }, selector)
for (const [path, width, height] of [['/es/', 1536, 730], ['/', 1280, 640], ['/es/', 1024, 700]]) {
  const { page, context } = await open(path, { width, height })
  await page.evaluate(() => document.querySelector('#award-rally').scrollIntoView({ behavior: 'instant' }))
  await page.waitForTimeout(1500)
  const bad = []
  for (const id of ['rally', 'huawei', 'conaiisi', 'inaria']) {
    if (id !== 'rally') await page.locator(`.folder[data-tone="${id}"] .folder__tab`).click()
    await page.waitForTimeout(2600)
    const fits = await page.evaluate((id) => {
      const folder = document.querySelector(`.folder[data-tone="${id}"]`)
      const body = folder.querySelector('.folder__body').getBoundingClientRect()
      const inside = [...folder.querySelectorAll('.folder__text > *, .pile__caption')].every((el) => el.getBoundingClientRect().bottom <= body.bottom + 1)
      return inside && body.bottom <= innerHeight + 1
    }, id)
    if (!fits || !(await onTop(page, `#award-${id}-title`))) bad.push(`${id} fits=${fits}`)
  }
  check(`folders: every tab brings its folder, whole, at ${width}x${height}`, bad.length === 0, bad.join(', '))
  await context.close()
}
{
  const { page, context } = await open('/es/', { width: 1536, height: 730 })
  await page.evaluate(() => document.querySelector('#award-huawei').scrollIntoView({ behavior: 'instant' }))
  await page.waitForTimeout(3000)
  check('record: the regional first place has its own card', (await page.locator('.record__rest .cell--latam h3').count()) === 1)
  const top = () => page.evaluate(() => [...document.querySelectorAll('.folder[data-tone="huawei"] .pile__print')].findIndex((el) => !el.inert))
  const film = () => page.evaluate(() => !document.querySelector('.folder[data-tone="huawei"] video').paused)
  check('pile: the film of the medals plays on top', (await top()) === 0 && (await film()))
  await page.locator('.folder[data-tone="huawei"] .pile__next').click()
  await page.waitForTimeout(1100)
  check('pile: the button brings the next photo, and the film waits', (await top()) === 1 && !(await film()))
  const drag = async (by) => {
    const box = await page.locator('.folder[data-tone="huawei"] .pile__print:not([inert])').boundingBox()
    const at = { x: box.x + box.width / 2, y: box.y + box.height / 2 }
    await page.mouse.move(at.x, at.y)
    await page.mouse.down()
    for (let i = 1; i <= 8; i++) {
      await page.mouse.move(at.x + (by * i) / 8, at.y + 4)
      await page.waitForTimeout(16)
    }
    await page.waitForTimeout(160)
    await page.mouse.up()
    await page.waitForTimeout(1100)
  }
  await drag(50)
  check('pile: a short drag puts the photo back', (await top()) === 1)
  await drag(-320)
  check('pile: a long one sends it to the back', (await top()) === 2)
  const said = await page.locator('.folder[data-tone="huawei"] .pile__caption').innerText()
  check('pile: the line under the photos follows', /ceremonia/i.test(said), said)
  const broken = await page.evaluate(async () => {
    const all = [...document.querySelectorAll('.pile__print img')]
    for (const img of all) img.loading = 'eager'
    await Promise.all(all.map((img) => img.decode().catch(() => null)))
    return all.filter((img) => !img.naturalWidth).length
  })
  check('pile: every photo loads', broken === 0, `${broken} broken`)
  // With the keyboard, backwards: the folder that gets the focus cannot stay covered.
  await page.evaluate(() => document.querySelector('#award-conaiisi').scrollIntoView({ behavior: 'instant' }))
  await page.waitForTimeout(1200)
  await page.locator('.folder[data-tone="conaiisi"] .folder__tab').focus()
  await page.keyboard.press('Shift+Tab')
  await page.waitForTimeout(2600)
  const focused = await page.evaluate(() => document.activeElement.closest('.folder')?.dataset.tone)
  check('folders: the keyboard never lands on a covered folder', focused === 'inaria' && (await onTop(page, '.folder[data-tone="inaria"] .pile__next')), focused)
  await context.close()
}

// From a short page to a section far down the long one, and back with the browser's button.
{
  const { page, context } = await open('/es/', { width: 1536, height: 730 })
  await page.evaluate(() => window.scrollTo({ top: document.querySelector('#work').getBoundingClientRect().top + scrollY + 400, behavior: 'instant' }))
  await page.waitForTimeout(600)
  const from = await page.evaluate(() => Math.round(scrollY))
  await page.locator('#work a[href$="/work/faro"]').first().evaluate((el) => el.click())
  await page.waitForURL('**/work/faro')
  await page.waitForTimeout(1800)
  await page.goBack()
  await page.waitForTimeout(1800)
  const back = await page.evaluate(() => Math.round(scrollY))
  check('routes: the back button returns to the same place', Math.abs(back - from) < 160, `${from} -> ${back}`)
  await page.goto(`${BASE}/es/work/faro`, { waitUntil: 'load' })
  await page.waitForTimeout(1200)
  await page.locator('.nav__link', { hasText: 'Contacto' }).click()
  await page.waitForTimeout(4500)
  const top = await page.evaluate(() => Math.round(document.querySelector('#contact')?.getBoundingClientRect().top ?? NaN))
  check('routes: a menu link from a case reaches its section', top > -120 && top < 220, `top=${top}`)
  await context.close()
}

// The phone menu closes and takes you there, from the home page and from a case.
for (const path of ['/es/', '/es/work/faro']) {
  const { page, context } = await open(path, { width: 390, height: 844, touch: true })
  await page.locator('.nav__burger').tap()
  await page.locator('#mobile-menu .menu__link', { hasText: 'Trayectoria' }).tap()
  await page.waitForTimeout(4000)
  const got = await page.evaluate(() => ({ closed: document.querySelector('#mobile-menu').hidden, top: Math.round(document.querySelector('#record')?.getBoundingClientRect().top ?? NaN) }))
  check(`menu (phone): a link from ${path} goes to its section`, got.closed && got.top > -120 && got.top < 220, JSON.stringify(got))
  await context.close()
}

// ---------------------------------------------------------------- the page under a finger
/** One finger that goes up the screen, so the page goes down. */
async function swipe(cdp, x, y, dy = -270) {
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] })
  for (let i = 1; i <= 6; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y + (dy * i) / 6 }] })
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
}

// On a phone the address bar hides going down and comes back going up. What is being read must stay
// where it is. A test window has no such bar, so the units that do not follow it get their height by hand.
{
  const [tall, short] = [844, 764]
  const { page, context } = await open('/es/work/taller', { width: 390, height: short, touch: true })
  await page.route(/\.css$/, async (route) => {
    const res = await route.fetch()
    const body = (await res.text()).replace(/([\d.]+)(svh|lvh|vh)\b/g, (_, n, unit) => `${(Number(n) * (unit === 'svh' ? short : tall)) / 100}px`)
    await route.fulfill({ response: res, body })
  })
  await page.goto(`${BASE}/es/`, { waitUntil: 'networkidle' })
  const moved = []
  for (const sel of ['#lockit', '[data-slug="susi"]', '[data-slug="eden"]', '[data-slug="eike"]', '#record', '#contact']) {
    await page.setViewportSize({ width: 390, height: tall })
    await page.evaluate((s) => document.querySelector(s).scrollIntoView({ block: 'start', behavior: 'instant' }), sel)
    await page.waitForTimeout(700)
    const before = await scrollTop(page, sel)
    await page.setViewportSize({ width: 390, height: short })
    await page.waitForTimeout(400)
    const jump = Math.round((await scrollTop(page, sel)) - before)
    if (Math.abs(jump) > 2) moved.push(`${sel} ${jump}px`)
  }
  check('phone: the address bar comes and goes without moving the page', moved.length === 0, moved.join(', '))
  await context.close()
}

// Nothing may keep the finger waiting for the page to answer, and the 3D locker does not load for
// somebody who only goes past it on the way to the projects.
{
  const { page, context, errors } = await open('/es/', { width: 390, height: 844, touch: true })
  const cdp = await context.newCDPSession(page)
  const holding = []
  for (const expression of ['window', 'document', 'document.documentElement', 'document.body', 'document.querySelector(".feat")']) {
    const { result } = await cdp.send('Runtime.evaluate', { expression })
    const { listeners } = await cdp.send('DOMDebugger.getEventListeners', { objectId: result.objectId })
    for (const l of listeners) if (/^touch(start|move)$/.test(l.type) && !l.passive) holding.push(`${expression} ${l.type}`)
  }
  check('phone: no listener holds the finger back', holding.length === 0, holding.join(', '))

  let model = 0
  page.on('request', (r) => {
    if (/lockit\.glb/.test(r.url())) model++
  })
  await page.locator('.nav__burger').tap()
  await page.locator('#mobile-menu a[href$="#work"]').tap()
  await page.waitForTimeout(4500)
  const top = await scrollTop(page, '#work')
  check('phone: going past the locker does not load it', model === 0 && top > -120 && top < 220, `model=${model} top=${Math.round(top)}`)

  // A finger on the screen stops a jump that is still on its way.
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
  await page.waitForTimeout(500)
  await page.locator('.nav__burger').tap()
  await page.locator('#mobile-menu a[href$="#contact"]').tap()
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 195, y: 600 }] })
  await page.waitForTimeout(60)
  const caught = await page.evaluate(() => scrollY)
  await page.waitForTimeout(1800)
  const held = await page.evaluate(() => scrollY)
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  const left = await scrollTop(page, '#contact')
  check('phone: a finger stops a jump on its way', caught > 0 && Math.abs(held - caught) <= 2 && left > 250, `${Math.round(caught)} -> ${Math.round(held)}, contact is still ${Math.round(left)}px away`)

  await page.evaluate(() => document.querySelector('#lockit').scrollIntoView({ block: 'start', behavior: 'instant' }))
  await page.waitForFunction(() => document.querySelector('.stage').dataset.status === 'ready', null, { timeout: 60000 }).catch(() => undefined)
  check('phone: the locker loads when you stop at it', model === 1 && errors.length === 0, `model=${model} ${errors.join(' | ')}`)
  await context.close()
}

// The places that have their own use for a finger let the page through too.
for (const [label, path, sel, swipes] of [
  ['a sticker', '/es/', '.sticker', 1],
  // Two, because a list that still has something to show moves first.
  ['the guests of Eike', '/es/work/eike', '.ek__list', 2],
  ['the terminal of carpincho', '/es/work/carpincho', '.cli__log', 2],
]) {
  const { page, context } = await open(path, { width: 390, height: 844, touch: true })
  const cdp = await context.newCDPSession(page)
  await page.evaluate((s) => document.querySelector(s).scrollIntoView({ block: 'center', behavior: 'instant' }), sel)
  await page.waitForTimeout(700)
  const at = await page.evaluate((s) => {
    const r = document.querySelector(s).getBoundingClientRect()
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, page: scrollY }
  }, sel)
  for (let i = 0; i < swipes; i++) {
    await swipe(cdp, at.x, at.y)
    await page.waitForTimeout(500)
  }
  const moved = (await page.evaluate(() => scrollY)) - at.page
  check(`phone: the page moves with the finger on ${label}`, moved > 150, `moved=${Math.round(moved)}`)

  // Sideways the finger still takes the sticker with it, and a tap still opens its story.
  if (sel === '.sticker') {
    const box = () => page.evaluate((s) => { const r = document.querySelector(s).getBoundingClientRect(); return { x: r.left, y: r.top + scrollY } }, sel)
    await page.evaluate((s) => document.querySelector(s).scrollIntoView({ block: 'center', behavior: 'instant' }), sel)
    await page.waitForTimeout(500)
    const from = await page.evaluate((s) => { const r = document.querySelector(s).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, side: r.left < innerWidth / 2 ? 1 : -1 } }, sel)
    const a = await box()
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: from.x, y: from.y }] })
    for (let i = 1; i <= 8; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: from.x + from.side * 10 * i, y: from.y + 3 * i }] })
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    await page.waitForTimeout(400)
    const b = await box()
    check('phone: a sticker still moves sideways', Math.abs(b.x - a.x) > 40, `moved=${Math.round(b.x - a.x)},${Math.round(b.y - a.y)}`)
    await page.locator('.sticker[aria-expanded]').nth(1).tap()
    check('phone: a tap still opens the story of a sticker', await page.locator('.stickers__fact').isVisible())
  }
  await context.close()
}

// ---------------------------------------------------------------- accessibility (axe)
const axeSource = require.resolve('axe-core/axe.min.js')
for (const [label, path, theme] of [
  ['home dark', '/', 'dark'],
  ['home light', '/', 'light'],
  ['home es', '/es/', 'dark'],
  ['case', '/work/crowdwisdom', 'dark'],
  ['case with a chart', '/es/work/la-fabiana', 'light'],
  ['case faro', '/work/faro', 'dark'],
  ['case carpincho', '/work/carpincho', 'light'],
  ['case dataleak', '/work/dataleak', 'dark'],
  ['case michicho', '/work/michicho', 'dark'],
  ['case michicho light', '/es/work/michicho', 'light'],
  ['case eden', '/es/work/eden', 'dark'],
  ['case eden light', '/work/eden', 'light'],
  ['case eike', '/work/eike', 'light'],
  ['case cuentas claras', '/es/work/cuentas-claras', 'dark'],
  ['case cheprecio', '/work/cheprecio', 'light'],
  ['case cheprecio dark', '/es/work/cheprecio', 'dark'],
]) {
  const { page, context } = await open(path, { theme })
  await page.waitForTimeout(2500)
  await page.addScriptTag({ path: axeSource })
  const result = await page.evaluate(() =>
    window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'] }),
  )
  const serious = result.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')
  check(
    `a11y: ${label} has no serious or critical violations`,
    serious.length === 0,
    serious.map((v) => `${v.id}(${v.nodes.length})`).join(', '),
  )
  for (const v of result.violations.filter((x) => !serious.includes(x))) {
    console.log(`      note  ${label}: ${v.id} [${v.impact}] x${v.nodes.length}`)
  }
  await context.close()
}

// ---------------------------------------------------------------- project clips
{
  const CARD = '.feat__card[data-slug="eike"]'
  const clip = (page) =>
    page.evaluate((q) => {
      const v = document.querySelector(`${q} video`)
      return v && { open: v.hasAttribute('data-open'), time: v.currentTime, paused: v.paused, sound: !v.muted }
    }, CARD)
  // On screen the card may be tilted a little, so sizes are read from the layout, before transforms.
  const reaches = (page, sides) =>
    page.evaluate(
      ([q, list]) => {
        const card = document.querySelector(q)
        const v = card.querySelector('video')
        const mini = v.parentElement
        const x = mini.offsetLeft + v.offsetLeft
        const y = mini.offsetTop + v.offsetTop
        const gap = { left: x, top: y, right: card.offsetWidth - x - v.offsetWidth, bottom: card.offsetHeight - y - v.offsetHeight }
        return list.every((s) => Math.abs(gap[s]) <= 1.5)
      },
      [CARD, sides],
    )
  const opened = (page) => page.waitForSelector(`${CARD} video[data-open]`, { timeout: 8000 }).then(() => true, () => false)

  {
    const { page, context, errors } = await open('/')
    const asked = []
    page.on('request', (r) => r.url().endsWith('.mp4') && asked.push(r.url()))
    await page.locator(CARD).scrollIntoViewIfNeeded()
    await page.waitForTimeout(1200)
    check('clip: nothing is downloaded before it is wanted', asked.length === 0 && (await clip(page)) === null, asked.join())
    await page.hover(CARD)
    check('clip: the mouse opens it', await opened(page))
    await page.waitForTimeout(1500)
    const on = await clip(page)
    check('clip: it moves, without sound', on.time > 0.5 && !on.paused && !on.sound, JSON.stringify(on))
    check('clip: it reaches the edges of the card', await reaches(page, ['top', 'right', 'bottom']))
    await page.screenshot({ path: 'e2e/out/clip-desktop.png' })
    await page.mouse.move(5, 5)
    await page.waitForTimeout(400)
    const off = await clip(page)
    check('clip: it closes and stops when the mouse leaves', !off.open && off.paused, JSON.stringify(off))
    await page.locator('.feat__card[data-slug="deployflow"]').focus()
    await page.keyboard.press('Tab')
    check('clip: the keyboard opens it too', await opened(page))
    check('clip: no console errors', errors.length === 0, errors.slice(0, 2).join(' | '))
    await context.close()
  }
  {
    const { page, context, errors } = await open('/es/', { width: 390, height: 844, locale: 'es-AR', touch: true })
    const centre = (q) => page.evaluate((s) => document.querySelector(s).scrollIntoView({ block: 'center', behavior: 'instant' }), q)
    await centre(CARD)
    check('clip (phone): the card in the middle of the screen plays', await opened(page))
    await page.waitForTimeout(1500)
    check('clip (phone): it reaches the edges of the card', await reaches(page, ['top', 'left', 'right']))
    await page.screenshot({ path: 'e2e/out/clip-phone.png' })
    await centre('.feat__card[data-slug="susi"]')
    await page.waitForTimeout(500)
    const away = await clip(page)
    check('clip (phone): it stops once the card leaves the middle', !away.open && away.paused, JSON.stringify(away))
    const sideways = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
    check('clip (phone): no sideways scroll, no console errors', sideways <= 0 && errors.length === 0, errors.slice(0, 2).join(' | '))
    await context.close()
  }
  {
    const { page, context } = await open('/', { reducedMotion: 'reduce' })
    await page.locator(CARD).scrollIntoViewIfNeeded()
    await page.hover(CARD)
    await page.waitForTimeout(800)
    check('clip: with reduced motion the preview stays and there is no video', (await clip(page)) === null)
    await context.close()
  }
}

// ---------------------------------------------------------------- the clips with a place on a page
{
  const state = (page) =>
    page.evaluate(() => {
      const v = document.querySelector('.clip video')
      return { time: v.currentTime, paused: v.paused, sound: !v.muted, label: document.querySelector('.clip__button').innerText.trim() }
    })
  const show = (page, q) => page.evaluate((s) => document.querySelector(s).scrollIntoView({ block: 'center', behavior: 'instant' }), q)

  for (const slug of ['lockit', 'la-fabiana', 'voltcare', 'climax', 'auctions', 'susi', 'faro', 'carpincho', 'dataleak', 'deployflow', 'cheprecio', 'michicho', 'eden', 'eike', 'cuentas-claras']) {
    const { page, context, errors } = await open(`/work/${slug}`)
    await show(page, '.clip')
    await page.waitForTimeout(2500)
    const s = await state(page)
    check(`page clip: ${slug} plays, without sound`, s.time > 0.5 && !s.paused && !s.sound && errors.length === 0, JSON.stringify(s) + errors.join())
    await context.close()
  }
  {
    const { page, context } = await open('/es/work/faro', { width: 390, height: 844, locale: 'es-AR', touch: true })
    await show(page, '.clip')
    await page.waitForTimeout(1500)
    await page.locator('.clip__button').click()
    const off = await state(page)
    check('page clip: the button pauses it', off.paused && off.label === 'Reproducir el video', JSON.stringify(off))
    await show(page, '#case-stack')
    await page.waitForTimeout(300)
    await show(page, '.clip')
    await page.waitForTimeout(900)
    check('page clip: it stays paused when the visitor comes back', (await state(page)).paused)
    await page.locator('.clip__button').click()
    await page.waitForTimeout(500)
    check('page clip: the button plays it again', !(await state(page)).paused)
    await show(page, '#case-stack')
    await page.waitForTimeout(400)
    check('page clip: it stops out of sight', (await state(page)).paused)
    await context.close()
  }
  {
    const { page, context } = await open('/work/lockit', { reducedMotion: 'reduce' })
    const asked = []
    page.on('request', (r) => r.url().endsWith('.mp4') && asked.push(r.url()))
    await show(page, '.clip')
    await page.waitForTimeout(1200)
    const s = await state(page)
    check('page clip: with reduced motion it waits for the visitor', s.paused && s.label === 'Play the video' && asked.length === 0, JSON.stringify(s))
    await page.locator('.clip__button').click()
    await page.waitForTimeout(1200)
    check('page clip: and plays if they ask', !(await state(page)).paused)
    await context.close()
  }
  for (const [name, size] of [
    ['desktop', {}],
    ['phone', { width: 390, height: 844, touch: true }],
  ]) {
    const { page, context, errors } = await open('/', size)
    await show(page, '.step')
    await page.waitForTimeout(3000)
    const s = await state(page)
    const fits = await page.evaluate(() => {
      const r = document.querySelector('.step .clip').getBoundingClientRect()
      return r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight && document.documentElement.scrollWidth <= innerWidth
    })
    check(`LockIT! chapter (${name}): the app plays on the App step`, s.time > 0.5 && !s.paused && errors.length === 0, JSON.stringify(s) + errors.join())
    check(`LockIT! chapter (${name}): it fits on the screen`, fits)
    await context.close()
  }
  {
    // The locker is drawn on a canvas: on a wide screen its left side is a little before the middle.
    const { page, context } = await open('/')
    const over = []
    for (const [width, height] of [[1024, 768], [1180, 820], [1279, 720], [1280, 720], [1366, 768], [1439, 900], [1440, 900], [1920, 1080]]) {
      await page.setViewportSize({ width, height })
      await page.waitForTimeout(250)
      const right = await page.evaluate(() => document.querySelector('.step .clip').getBoundingClientRect().right / innerWidth)
      if (right > 0.49) over.push(`${width}: ${right.toFixed(3)}`)
    }
    check('LockIT! chapter: the phone stays off the locker at every width', over.length === 0, over.join(', '))
    await context.close()
  }
}

// ---------------------------------------------------------------- the previews play again, taking turns
{
  // Every time a preview starts over its node is new, so counting new nodes counts the replays.
  const watch = async (page) => {
    await page.evaluate(() => {
      window.__plays = []
      const from = performance.now()
      new MutationObserver((list) => {
        for (const m of list)
          for (const n of m.addedNodes)
            if (n.nodeType === 1 && n.matches('.mini'))
              window.__plays.push({ slug: n.closest('.feat__card').dataset.slug, at: Math.round(performance.now() - from) })
      }).observe(document.querySelector('.feat'), { childList: true, subtree: true })
      document.querySelector('.feat').scrollIntoView({ block: 'start', behavior: 'instant' })
    })
    return () => page.evaluate(() => window.__plays)
  }
  {
    const { page, context, errors } = await open('/')
    const plays = await watch(page)
    await page.waitForTimeout(32000)
    const seen = await plays()
    const gaps = seen.slice(1).map((p, i) => p.at - seen[i].at)
    check('previews: they rest first, then play again', seen.length >= 3 && seen[0].at >= 13500, JSON.stringify(seen))
    check('previews: one at a time, with a pause in between', gaps.every((g) => g >= 4500), gaps.join())
    check('previews: a different card each time', new Set(seen.map((p) => p.slug)).size === seen.length)
    check('previews: no console errors', errors.length === 0, errors.slice(0, 2).join(' | '))
    await context.close()
  }
  {
    const { page, context } = await open('/', { reducedMotion: 'reduce' })
    const plays = await watch(page)
    await page.waitForTimeout(17000)
    check('previews: with reduced motion they stay still', (await plays()).length === 0)
    await context.close()
  }
}

// ---------------------------------------------------------------- the animations that live in their own page
for (const [slug, words] of [
  ['crowdwisdom', ['+55,0%', '0,15']],
  ['la-fabiana', ['23,75%', 'Meta: 15%']],
]) {
  const moving = (page) => page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running' && a.effect?.target?.closest?.('.case__mini')).length)
  {
    const { page, context, errors } = await open(`/es/work/${slug}`, { width: 1536, height: 730 })
    const text = await page.locator('.case__mini').innerText()
    await page.waitForTimeout(3500)
    const rest = await moving(page)
    await page.mouse.move(5, 700)
    await page.hover('.case__mini')
    await page.waitForTimeout(250)
    const again = await moving(page)
    // Beside the title, whole on the first screen, and touching none of the words.
    const place = await page.evaluate(() => {
      const box = (q) => document.querySelector(q).getBoundingClientRect()
      const mini = box('.case__mini')
      const range = document.createRange()
      const right = ['.case__title', '.case__tagline'].map((q) => (range.selectNodeContents(document.querySelector(q)), range.getBoundingClientRect().right))
      return { free: Math.round(mini.left - Math.max(...right)), top: Math.round(mini.top), bottom: Math.round(mini.bottom) }
    })
    check(`${slug}: its animation is at the top of its page, and the pointer plays it again`,
      words.every((w) => text.includes(w)) && rest === 0 && again > 0 && place.free > 0 && place.top > 60 && place.bottom <= 730 && errors.length === 0,
      JSON.stringify({ rest, again, place }) + errors.join())
    await context.close()
  }
  {
    const { page, context } = await open(`/work/${slug}`, { width: 390, height: 844, touch: true, reducedMotion: 'reduce' })
    await page.locator('.case__mini').scrollIntoViewIfNeeded()
    await page.waitForTimeout(500)
    const wide = await page.evaluate(() => {
      const mini = document.querySelector('.case__mini')
      return [document.documentElement.scrollWidth - innerWidth, mini.scrollWidth - mini.clientWidth]
    })
    check(`${slug} (phone): its animation fits, and rests with reduced motion`, wide.every((n) => n <= 0) && (await moving(page)) === 0, wide.join())
    await context.close()
  }
}

// ---------------------------------------------------------------- contact form (no message leaves this machine)
for (const [label, path, size, sentText] of [
  ['desktop', '/', { theme: 'dark' }, 'MESSAGE SENT'],
  ['phone, Spanish', '/es/', { theme: 'light', width: 390, height: 844, locale: 'es-AR' }, 'MENSAJE ENVIADO'],
]) {
  const { page, context, errors } = await open(path, size)
  const shot = (name) => page.screenshot({ path: `e2e/out/contact-${label.split(',')[0]}-${name}.png` })
  const violations = async () => {
    await page.addScriptTag({ path: axeSource })
    const result = await page.evaluate(() => window.axe.run('#contact', { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] }))
    return result.violations.map((v) => `${v.id}(${v.nodes.length})`).join(', ')
  }
  const posted = []
  let answer = { status: 502, json: { error: 'send' } }
  await page.route('**/api/contact', async (route) => {
    posted.push(route.request().postDataJSON())
    await new Promise((r) => setTimeout(r, 300))
    await route.fulfill(answer)
  })
  const button = page.locator('.cform button[type="submit"]')
  const field = (name) => page.locator(`#contact-${name}`)

  await page.locator('.locker').scrollIntoViewIfNeeded()
  await page.locator('.locker[data-open="true"]').waitFor({ timeout: 8000 })
  await page.waitForTimeout(2000)
  await shot('form')

  // The squirrel of LockIT! comes up behind the form, clear of the text.
  const squirrel = () =>
    page.evaluate(() => {
      const rect = (el) => el.getBoundingClientRect()
      const sq = document.querySelector('.sq')
      if (!sq) return null
      const edge = rect(document.querySelector('.locker')).top
      const body = rect(sq.querySelector('.sq__cut'))
      const text = [...document.querySelectorAll('.contact__title, .contact .lead')].map((el) => {
        const range = document.createRange()
        range.selectNodeContents(el)
        return rect(range)
      })
      const hits = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom
      const [face, eyes] = ['.sq__face', '.sq__eyes'].map((s) => new DOMMatrix(getComputedStyle(sq.querySelector(s)).transform))
      return {
        up: edge - body.top > rect(sq).height * 0.85,
        clear: !text.some((t) => hits(t, body)),
        hidden: sq.getAttribute('aria-hidden') === 'true' && getComputedStyle(sq).pointerEvents === 'none',
        seen: body.top >= document.querySelector('.nav').getBoundingClientRect().bottom - rect(sq).height * 0.3 && edge <= window.innerHeight,
        look: { x: face.e + eyes.e, y: face.f + eyes.f },
      }
    })
  await page.waitForTimeout(2200)
  const peek = await squirrel()
  check(`contact (${label}): the squirrel comes up, clear of the text`, peek?.up && peek.clear && peek.hidden, JSON.stringify(peek))
  if (size.width === undefined) {
    const looks = []
    for (const x of [40, 1400]) {
      await page.mouse.move(x, 450)
      await page.waitForTimeout(700)
      looks.push((await squirrel()).look.x)
    }
    check(`contact (${label}): its eyes follow the pointer`, looks[0] < -1 && looks[1] > 0.8, looks.join(' '))
  }
  await field('message').focus()
  await page.waitForTimeout(700)
  const reading = await squirrel()
  check(`contact (${label}): it looks at the field being written in`, reading.look.y > 1, JSON.stringify(reading.look))

  await button.click()
  const empty = await page.evaluate(() => ({
    errors: document.querySelectorAll('.cform__error').length,
    focus: document.activeElement?.id,
    described: [...document.querySelectorAll('.cform__input')].every((i) => document.getElementById(i.getAttribute('aria-describedby') ?? '')),
  }))
  check(`contact (${label}): an empty form names its three errors and focuses the first`, empty.errors === 3 && empty.focus === 'contact-name' && empty.described && posted.length === 0, JSON.stringify(empty))
  await page.waitForTimeout(300)
  const formIssues = await violations()
  check(`contact (${label}): a11y with errors showing`, formIssues === '', formIssues)
  await shot('errors')

  await field('name').fill('Ada Lovelace')
  await field('email').fill('ada@example')
  await field('message').fill('Hello Max.\nCan we talk on Monday?')
  await button.click()
  const typo = await page.locator('.cform__error').count()
  check(`contact (${label}): a mistyped email is caught before sending`, typo === 1 && posted.length === 0, `errors=${typo}`)
  await field('email').fill('ada@example.com')

  // Failures: the function says no, then a host without the function answers with the home page.
  for (const [why, next] of [
    ['an error', { status: 502, json: { error: 'send' } }],
    ['a web page with status 200', { status: 200, contentType: 'text/html', body: '<!doctype html><title>Home</title>' }],
  ]) {
    answer = next
    await button.click()
    await page.locator('.cform__failed').waitFor({ state: 'detached', timeout: 3000 }).catch(() => undefined)
    await page.locator('.cform__failed').waitFor({ timeout: 5000 }).catch(() => undefined)
    const state = await page.evaluate(() => ({
      open: document.querySelector('.locker')?.dataset.open,
      text: document.querySelector('#contact-message')?.value,
      link: document.querySelector('.cform__failed a')?.getAttribute('href') ?? '',
    }))
    check(
      `contact (${label}): ${why} keeps the message and offers the email`,
      state.open === 'true' && state.text.includes('Monday') && state.link.startsWith('mailto:') && state.link.includes('Monday'),
      JSON.stringify(state),
    )
  }
  await shot('failed')

  answer = { status: 200, json: { ok: true } }
  const before = posted.length
  await button.dblclick()
  await page.locator('.locker__thanks').waitFor({ timeout: 5000 }).catch(() => undefined)
  await page.waitForTimeout(1800)
  const sent = await page.evaluate(() => ({
    open: document.querySelector('.locker')?.dataset.open,
    lcd: document.querySelector('.locker__lcd')?.textContent,
    thanks: document.querySelector('.locker__thanks')?.textContent ?? '',
    focusInside: !!document.activeElement?.closest('.locker__thanks'),
    inert: document.querySelector('.locker__cavity')?.inert,
  }))
  check(
    `contact (${label}): a sent message shuts the door and says so`,
    sent.open === 'false' && sent.lcd === sentText && sent.thanks.includes('Ada Lovelace') && sent.thanks.includes('ada@example.com') && sent.focusInside && sent.inert,
    JSON.stringify(sent),
  )
  const inView = await page.evaluate(() => {
    const nav = document.querySelector('.nav').getBoundingClientRect().bottom
    return ['.locker__lcd', '.locker__thanks'].every((s) => {
      const box = document.querySelector(s)?.getBoundingClientRect()
      return box && box.top >= nav && box.bottom <= window.innerHeight
    })
  })
  check(`contact (${label}): the confirmation is on the screen, clear of the navigation`, inView)
  check(`contact (${label}): a double click sends once, with an empty trap`, posted.length === before + 1 && posted.at(-1).website2 === '' && posted.at(-1).name === 'Ada Lovelace', `sent=${posted.length - before}`)
  const party = await squirrel()
  check(`contact (${label}): the squirrel is seen over the thanks`, party.up && party.seen, JSON.stringify(party))
  const doorIssues = await violations()
  check(`contact (${label}): a11y with the door shut`, doorIssues === '', doorIssues)
  await shot('sent')

  await page.locator('.locker__thanks button').click()
  await page.waitForTimeout(400)
  const again = await page.evaluate(() => ({ focus: document.activeElement?.id, left: document.querySelector('#contact-message')?.value, open: document.querySelector('.locker')?.dataset.open }))
  check(`contact (${label}): writing another opens the door on an empty form`, again.focus === 'contact-name' && again.left === '' && again.open === 'true', JSON.stringify(again))
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  // The browser itself logs the 502 this test asked for.
  const real = errors.filter((e) => !e.includes('502'))
  check(`contact (${label}): no sideways scroll, no console errors`, overflow <= 1 && real.length === 0, `overflow=${overflow} ${real.slice(0, 2).join(' | ')}`)
  await context.close()
}

{
  const { page, context } = await open('/', { reducedMotion: 'reduce' })
  await page.locator('.locker').scrollIntoViewIfNeeded()
  await page.locator('.sq').waitFor({ state: 'attached', timeout: 8000 })
  await page.mouse.move(40, 300)
  await page.waitForTimeout(500)
  const still = await page.evaluate(() => {
    const top = (s) => document.querySelector(s).getBoundingClientRect().top
    const style = (s) => getComputedStyle(document.querySelector(s))
    return { up: top('.locker') - top('.sq__cut') > 200, look: [style('.sq__face').transform, style('.sq__eyes').transform].join() }
  })
  check('reduced motion: the squirrel is there and stays still', still.up && still.look === 'none,none', JSON.stringify(still))
  await context.close()
}

await browser.close()
console.log(failures === 0 ? '\nAll checks passed.' : `\n${failures} check(s) failed.`)
process.exit(failures === 0 ? 0 : 1)
