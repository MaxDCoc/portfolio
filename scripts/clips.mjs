/**
 * The clips of the projects, by project slug. scripts/record-clips.mjs plays and records them.
 *
 * A clip is either a running project (`url` and `play`, with the actions of the recorder's stage) or
 * a `film`: a screen recording in the folder FILMS, cut in shots, with a camera that moves over it.
 */
import { connect, createServer } from 'node:net'
import { once } from 'node:events'

const pause = (ms) => new Promise((r) => setTimeout(r, ms))

/** Changes the URL of Faro's demo monitor, with the demo key its README gives for a local run. */
async function payments(code) {
  const api = 'http://localhost:8787'
  const { monitors } = await (await fetch(`${api}/api/status`)).json()
  const { id } = monitors.find((m) => m.name.startsWith('Payments'))
  const res = await fetch(`${api}/api/admin/monitors/${id}`, {
    method: 'PATCH',
    headers: { 'content-type': 'application/json', authorization: 'Bearer faro_demo_key_change_me' },
    body: JSON.stringify({ config: { url: `${api}/demo/status/${code}` } }),
  })
  if (!res.ok) throw new Error(`Faro answered ${res.status}`)
}

/** One RESP2 reply from the front of `text`, as [its lines in redis-cli's format, the rest], if it is complete. */
function readReply(text) {
  const end = text.indexOf('\r\n')
  if (end < 0) return undefined
  const [kind, head, rest] = [text[0], text.slice(1, end), text.slice(end + 2)]
  if (kind === '+') return [[head], rest]
  if (kind === '-') return [[`(error) ${head}`], rest]
  if (kind === ':') return [[`(integer) ${head}`], rest]
  const size = Number(head)
  if (kind === '$') {
    if (size < 0) return [['(nil)'], rest]
    if (rest.length < size + 2) return undefined
    return [[JSON.stringify(rest.slice(0, size))], rest.slice(size + 2)]
  }
  const items = []
  let left = rest
  for (let i = 1; i <= size; i++) {
    const item = readReply(left)
    if (!item) return undefined
    items.push(`${i}) ${item[0].join('\n')}`)
    left = item[1]
  }
  return [items, left]
}

/** A connection to a Redis-compatible server on this computer. */
async function client(port, onReply) {
  const socket = connect(port, '127.0.0.1')
  await once(socket, 'connect')
  let text = ''
  // The commands here are plain ASCII, so characters and bytes are the same thing.
  socket.setEncoding('latin1').on('data', (chunk) => {
    text += chunk
    for (let reply = readReply(text); reply; reply = readReply(text)) {
      text = reply[1]
      onReply(reply[0])
    }
  })
  return {
    send(command) {
      const words = command.match(/"[^"]*"|\S+/g).map((w) => w.replace(/^"|"$/g, ''))
      socket.write(`*${words.length}\r\n${words.map((w) => `$${w.length}\r\n${w}\r\n`).join('')}`)
    },
    close: () => socket.destroy(),
  }
}

/** Two terminals, one above the other: the upper one is what fits on the card of a wide screen. */
const TERMINALS = `<!doctype html><style>
  body { margin: 0; height: 100vh; display: grid; grid-template-rows: 206px 1fr; overflow: hidden;
    background: #17110b; color: #f4e9dc; font: 15px/23px 'Cascadia Mono', Consolas, monospace }
  section { padding: 11px 16px; overflow: hidden; white-space: pre }
  section + section { border-top: 1px solid #4a3828; background: #1e1610 }
  i { color: #b59a7c; font-style: normal }
  b { color: #ff9d4d; font-weight: 400 }
  u { display: inline-block; width: 8px; height: 17px; margin-bottom: -3px; background: #ff9d4d }
</style><section id="one"></section><section id="two"></section>`

const PROMPT = '127.0.0.1:6380> '

/**
 * What LockIT!'s app gets from its server in the clip, with the routes and shapes of the demo server of
 * the stand at UTN FRRe. The person, the parcel and the locker's "it opened" are made up here: nothing
 * reaches the real platform, and every other request is refused.
 */
async function lockitServer(page) {
  let status = 'in_locker'
  const now = () => new Date().toISOString()
  const later = (minutes) => new Date(Date.now() + minutes * 60_000).toISOString()
  const locker = { id: 'demo', name: 'Locker UTN FRRe', address: 'Stand LockIT!, UTN FRRe', lat: -27.4512, lng: -58.979 }
  const shipment = () => ({
    id: 'demo',
    trackingCode: 'LCK-DEMO',
    status,
    senderId: 'shop',
    buyerId: 'demo',
    recipientName: 'Cliente de prueba',
    description: 'Auriculares inalámbricos',
    size: 'S',
    priceCents: 350000,
    courierFeeCents: 80000,
    createdAt: now(),
    updatedAt: now(),
    expiresAt: later(46 * 60),
    destLocker: { ...locker, compartments: [{ id: 'demo' }] },
    dispatchModality: 'locker',
    compartment: { label: 'S-01' },
    originLocker: null,
    originDepositedAt: null,
    ratings: [],
    sender: { fullName: 'Tienda de ejemplo', merchantProfile: { businessName: 'Tienda de ejemplo', address: null } },
  })
  const answers = {
    'GET /me': () => ({ id: 'demo', email: 'demo@example.com', fullName: 'Cliente de prueba', role: 'buyer', notificationPrefs: {} }),
    'GET /notifications': () => [],
    'GET /lockers': () => [{ ...locker, is24h: true, status: 'active', availability: { S: { free: 0, total: 1 }, M: { free: 0, total: 0 }, L: { free: 0, total: 0 } } }],
    'GET /shipments': (query) => (query.get('status') === 'pending_recipient' ? [] : [shipment()]),
    'GET /shipments/demo': shipment,
    'POST /shipments/demo/code': () => ({
      code: '482915',
      expiresAt: later(15),
      trackingCode: 'LCK-DEMO',
      locker: { name: locker.name, address: locker.address },
      compartment: { label: 'S-01' },
      pickupDeadline: null,
      isRecipient: true,
    }),
    'POST /shipments/demo/open': () => {
      status = 'completed'
      return shipment()
    },
  }
  const headers = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' }
  await page.route('**/*', (route) => {
    const url = new URL(route.request().url())
    if (url.port === '8081' || !url.protocol.startsWith('http')) return route.continue()
    if (url.port !== '3000') return route.abort()
    const method = route.request().method()
    if (method === 'OPTIONS') return route.fulfill({ status: 204, headers })
    const answer = answers[`${method} ${url.pathname.replace('/api', '')}`]
    return route.fulfill({ status: answer ? 200 : 404, headers, json: answer ? { data: answer(url.searchParams) } : { error: { message: 'Not in the demo' } } })
  })
}

/**
 * The signal of a phone: a tunnel to the running project that can be cut, as in the project's own tests.
 * Cutting it also leaves the workers of the page without a network, which `setOffline` alone does not.
 */
const SIGNAL = 10001
const signal = {
  plugs: new Set(),
  on: () =>
    new Promise((ready, fail) => {
      signal.server = createServer((phone) => {
        const server = connect(10000, '127.0.0.1')
        for (const end of [phone, server]) {
          signal.plugs.add(end)
          end.on('error', () => {})
          end.on('close', () => {
            signal.plugs.delete(end)
            phone.destroy()
            server.destroy()
          })
        }
        phone.pipe(server).pipe(phone)
      })
      signal.server.once('error', fail).listen(SIGNAL, '127.0.0.1', ready)
    }),
  off() {
    const closed = new Promise((done) => signal.server.close(done))
    for (const plug of signal.plugs) plug.destroy()
    return closed
  },
}

export const CLIPS = {
  /**
   * A question to the agent, the chart that answers it, and a task that waits for a person to approve it.
   * Needs the page of DataLeak (`python -m dataleak.agente pagina`) on port 8502, from a copy without the
   * saved chats. The model is a local server that repeats the plans the real one gave to these two requests
   * in the project's own evaluation (A02, there in other words, and A07).
   */
  dataleak: {
    url: 'http://localhost:8502',
    viewport: { width: 440, height: 396 },
    skip: 56,
    below: 46,
    locale: 'es-AR',
    ready: 'load',
    async play(s) {
      const main = s.page.locator('[data-testid="stMainBlockContainer"]')
      // Scrolls the page's own panel until `target` is `gap` px from the top, under its bar.
      const bring = async (target, gap, seconds) => {
        const y = await main.evaluate((el) => {
          while (!/auto|scroll/.test(getComputedStyle(el).overflowY)) el = el.parentElement
          return el.scrollTop
        })
        await s.glide(main, y + (await target.boundingBox()).y - gap, seconds)
      }
      await s.until('[data-testid="stChatInput"] textarea')
      const ask = main.locator('button', { hasText: 'En Corrientes se busca' })
      await s.until('[data-testid="stMainBlockContainer"] button:has-text("En Corrientes se busca")')
      await s.hold(1)
      await bring(main.locator('text=saber del NEA').first(), 76, 0.1)
      await s.place({ x: 350, y: 380 })
      s.roll()
      await s.hold(0.5)
      await s.move(ask, 0.6)
      await s.click()
      await s.hold(0.25)
      await s.until('[data-testid="stVegaLiteChart"] canvas, [data-testid="stVegaLiteChart"] svg')
      await s.until('[data-testid="stExpander"]:has-text("Detalles de la corrida")')
      await bring(main.locator('[data-testid="stChatMessage"]').first(), 64, 1 / 30)
      await s.hold(0.7)
      await bring(main.locator('[data-testid="stMetric"]').first(), 70, 0.7)
      await s.hold(0.9)
      const chart = main.locator('[data-testid="stVegaLiteChart"]')
      await bring(chart, 66, 0.8)
      await s.hold(1.2)
      const box = s.page.locator('[data-testid="stChatInput"] textarea')
      await s.move(box, 0.4)
      await s.click()
      await box.evaluate((el) => (el.spellcheck = false))
      const order = 'Anotá una tarea para que el equipo releve el barrio Centro de Corrientes la semana que viene.'
      for (let i = 0; i < order.length; i += 3) {
        await s.page.keyboard.insertText(order.slice(i, i + 3))
        await s.hold(1 / 30)
      }
      await s.page.keyboard.press('Enter')
      await s.until('button:has-text("Aprobar")')
      // The page goes down by itself to its newest message: let it finish before moving it.
      await s.hold(0.4)
      await bring(main.locator('text=propuesta para').last(), 78, 0.6)
      await s.hold(0.9)
      const name = s.page.locator('input[aria-label="Tu nombre"]').last()
      await bring(name, 118, 0.5)
      await s.move(name, 0.35)
      await s.click()
      for (const letter of 'Max') {
        await s.page.keyboard.insertText(letter)
        await s.hold(0.1)
      }
      await s.page.keyboard.press('Tab')
      const approve = s.page.locator('button', { hasText: 'Aprobar' }).last()
      await s.move(approve, 0.45)
      await s.click()
      await s.until('text=Aprobada por Max')
      await s.hold(1.2)
      // Ends on the chart, which is also the still.
      await bring(chart, 66, 0.9)
      await s.hold(0.4)
    },
  },

  /**
   * Thirty requests at once: the API answers them all, the queue fills up and the workers go from one to
   * three. Needs the dashboard of DeployFlow (lab2/services/web, built) on port 5181. Its own simulated
   * mode, made for a machine without Docker, plays the system in the browser.
   */
  deployflow: {
    url: 'http://localhost:5181',
    viewport: { width: 700, height: 464 },
    crf: 28,
    locale: 'es-AR',
    before: (page) => page.route('**/api/**', (route) => route.fulfill({ status: 404 })),
    async play(s) {
      const button = (name) => s.page.locator('.layout button', { hasText: name })
      await button('Escalar workers').click()
      await button('Ver todo en vivo').click()
      const launch = button('Lanzar 30 pipelines')
      await s.hold(0.5)
      await s.jump((await launch.evaluate((el) => el.getBoundingClientRect().top + scrollY)) - 150)
      await s.place({ x: 520, y: 380 })
      s.roll()
      await s.hold(0.3)
      await s.move(launch, 0.6)
      await s.click()
      await s.scroll((await s.top('.diagram-wrap')) + 28, 0.7, { x: 660, y: 432 })
      await s.hold(2.6)
      // The buttons that scale the workers are in the script of the demo, above what the clip shows.
      await button(/^3$/).evaluate((el) => el.click())
      await s.hold(5)
    },
  },

  /** The cost line gives its values month by month, the clients section opens, and the theme changes. */
  'la-fabiana': {
    url: 'https://dashboard-la-fabiana.vercel.app',
    viewport: { width: 440, height: 400 },
    locale: 'es-AR',
    async play(s) {
      const finance = s.page.locator('.lf-nav-item').nth(0)
      const clients = s.page.locator('.lf-nav-item').nth(1)
      const theme = s.page.locator('#lf-theme-toggle')
      // Puts the gauge's card right under the page's fixed bar.
      const gauge = 112
      await s.jump(gauge)
      await s.place(theme)
      await s.click()
      await s.hold(1)
      await s.click()
      s.roll()
      await s.hold(0.5)
      // From the middle on: in a window this narrow the chart's tooltip falls off the left edge before it.
      await s.scroll((await s.top('#line-costos')) - 122, 0.8, { x: 262, y: 262 })
      await s.move({ x: 388, y: 205 }, 1.5)
      await s.hold(0.25)
      await s.scroll(gauge, 0.7, clients)
      await s.click()
      await s.hold(0.6)
      await s.move(theme, 0.5)
      await s.click()
      await s.hold(1.1)
      await s.move(finance, 0.5)
      await s.click()
      await s.hold(0.5)
      // The last frame is the click that starts the first one, so the loop has no visible cut.
      await s.move(theme, 0.5)
    },
  },

  /** A filter changes the numbers, the repair time opens branch by branch, and the whole report shows. */
  voltcare: {
    film: 'Video Project 1.mp4',
    viewport: { width: 368, height: 306 },
    shots: [
      { from: 3.3, to: 5.2, speed: 1, camera: [{ t: 0, x: 0, y: 0, w: 590 }] },
      {
        from: 27,
        to: 34.4,
        speed: 1.3,
        camera: [
          { t: 28.3, x: 572, y: 427, w: 352 },
          { t: 29.2, x: 742, y: 427, w: 352 },
          { t: 30.5, x: 742, y: 427, w: 352 },
          { t: 31.9, x: 557, y: 119, w: 723 },
        ],
      },
    ],
  },

  /** A monitored service goes down for real, and the open page turns red by itself. Needs Faro's demo running. */
  faro: {
    url: 'http://localhost:5180',
    viewport: { width: 440, height: 366 },
    locale: 'en',
    scheme: 'dark',
    // Its live stream never lets the network rest.
    ready: 'load',
    async play(s) {
      await s.place({ x: 560, y: 120 })
      await payments(200)
      await s.until('.page[data-overall="operational"]')
      s.roll()
      await s.hold(1.4)
      await payments(503)
      await s.until('.page[data-overall="partial_outage"]')
      await s.hold(1.6)
      await s.scroll((await s.top('.service:last-child')) - 2, 0.9)
      await s.hold(1.2)
      await s.scroll((await s.top('#incidents-title')) - 14, 0.9)
      await s.hold(1.4)
      await s.scroll(0, 0.9)
      await s.hold(0.3)
    },
  },

  /**
   * A validator approves a measurement and the dashboard counts it. Needs SUSI running on port 5174 with
   * a fresh `seed_demo` (the measurement can be approved once) and its password in SUSI_DEMO_PASSWORD.
   */
  susi: {
    url: 'http://localhost:5174/login',
    viewport: { width: 620, height: 428 },
    locale: 'es-AR',
    async play(s) {
      const tab = (name) => s.page.locator('.barra nav a', { hasText: name })
      const fields = s.page.locator('form input')
      await fields.nth(0).fill('validador.demo')
      await fields.nth(1).fill(process.env.SUSI_DEMO_PASSWORD)
      await s.page.locator('button[type=submit]').click()
      await s.until('.barra')
      await tab('Validaciones').click()
      await s.until('article')
      await s.place({ x: 300, y: 300 })
      await s.hold(0.5)
      s.roll()
      await s.hold(0.5)
      await s.move(s.page.locator('article button').first(), 0.8)
      await s.hold(0.15)
      await s.click()
      await s.until('text=No hay mediciones')
      await s.hold(0.8)
      await s.move(tab('Tablero'), 0.6)
      await s.click()
      await s.until('.graficos canvas')
      await s.hold(0.6)
      // The bar at the top stays put and covers 96 px of whatever is scrolled under it.
      const card = (title) => s.page.locator('.graficos section', { hasText: title }).evaluate((el) => el.getBoundingClientRect().top + scrollY)
      await s.scroll((await s.top('.aviso')) - 14, 0.8, { x: 560, y: 330 })
      await s.hold(1.1)
      await s.scroll((await card('Embudo')) - 36, 0.8)
      await s.hold(1.2)
      await s.scroll((await card('Por región')) - 108, 0.8)
      await s.hold(1.1)
    },
  },

  /**
   * An overdue service is done: the next date sets itself and the customer leaves the list. Needs Climax
   * on port 5175 with a scratch database of invented customers, its sign-in replaced the way its own tests
   * do it, and VITE_SUPABASE_URL=http://127.0.0.1:9. Never record it with the real customers.
   */
  climax: {
    url: 'http://localhost:5175',
    viewport: { width: 440, height: 366 },
    locale: 'es-AR',
    storage: {
      'sb-127-auth-token': JSON.stringify({
        access_token: 'demo',
        refresh_token: 'demo',
        token_type: 'bearer',
        expires_in: 360000,
        expires_at: Math.floor(Date.now() / 1000) + 360000,
        user: { id: 'demo', aud: 'authenticated', role: 'authenticated' },
      }),
    },
    async play(s) {
      await s.until('main li')
      await s.place({ x: 330, y: 292 })
      s.roll()
      await s.hold(1.3)
      // A cut to the customer's equipment: the two lists in between add nothing.
      await s.page.evaluate(() => {
        history.pushState({}, '', '/equipos/1')
        dispatchEvent(new PopStateEvent('popstate'))
      })
      await s.until('a[href="/servicios/1/editar"]')
      await s.hold(0.7)
      const add = s.page.locator('a[href="/equipos/1/servicios/nuevo"]')
      await s.scroll(186, 0.7, { x: 372, y: 138 })
      await s.hold(0.4)
      await s.move(add, 0.2)
      await s.click()
      await s.until('form')
      await s.jump(0)
      await s.hold(0.6)
      await s.scroll(200, 0.7, { x: 240, y: 250 })
      await s.move(s.page.locator('form button[type=submit]'), 0.2)
      await s.click()
      await s.until('a[href="/servicios/5/editar"]')
      await s.scroll(240, 0.4, { x: 330, y: 250 })
      await s.hold(1.5)
      await s.move(s.page.locator('nav a', { hasText: 'Oportunidades' }), 0.6)
      await s.click()
      await s.until('main li')
      await s.jump(0)
      await s.hold(1.6)
    },
  },

  /**
   * The last seconds of an auction: bids from outside, bids from the page, and Redis closing it. Needs the
   * API on port 3000 with an empty Redis (`--notify-keyspace-events Ex`) and the web on port 5176.
   */
  auctions: {
    url: 'http://localhost:5176',
    viewport: { width: 660, height: 550 },
    skip: 78,
    locale: 'es-AR',
    storage: { subastas_usuario: 'Max' },
    ready: 'load',
    async play(s) {
      const post = async (path, body) => {
        const res = await fetch(`http://localhost:3000/api/subastas${path}`, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(body),
        })
        if (!res.ok) throw new Error(`The auctions answered ${res.status}`)
        return res.json()
      }
      const price = (amount) => s.until(`.monto-destacado:text-is("$${amount}")`)
      // Drawing takes longer than the clip lasts, so the auction gets time to spare and the page's clock
      // jumps to its last seconds. The close at the end is the real one, when its key expires in Redis.
      const seconds = 120
      const nombre = 'Monitor de 27 pulgadas'
      const { id, creadaEn } = await post('', { nombre, montoInicial: 100, duracionSegundos: seconds })
      await post(`/${id}/pujas`, { usuario: 'Ana', monto: 120 })
      await s.until(`text=${nombre}`)
      await s.page.getByText(nombre).first().click()
      await s.until('.detalle-socket-indicator:has-text("Socket en vivo")')
      await s.page.clock.pauseAt(creadaEn + seconds * 1000 - 9500)
      await s.until('.detalle-socket-indicator:has-text("Socket en vivo")')
      await s.jump((await s.top('.badge-live')) - 92)
      await s.place({ x: 250, y: 520 })
      await s.hold(0.4)
      s.roll()
      await s.hold(0.9)
      await post(`/${id}/pujas`, { usuario: 'Bruno', monto: 150 })
      await price(150)
      await s.hold(0.9)
      await s.move(s.page.locator('.puja-form-box button[type=submit]'), 0.7)
      await s.click()
      await price(160)
      await s.hold(1.2)
      await post(`/${id}/pujas`, { usuario: 'Ana', monto: 200 })
      await price(200)
      await s.hold(0.8)
      await s.click()
      await price(210)
      await s.hold(0.4)
      await s.move({ x: 250, y: 560 }, 0.6)
      while (!(await s.page.textContent('.badge-live')).includes(' 0s')) await s.hold(0.1)
      await s.hold(0.6)
      await s.until('.ganador-banner')
      await s.hold(1.8)
    },
  },

  /**
   * A parcel is ready, the app gives its code, and the door opens. Needs the web export of LockIT!'s app on
   * port 8081, built with EXPO_NO_DOTENV=1 and EXPO_PUBLIC_API_URL=http://127.0.0.1:3000/api, and no server.
   */
  lockit: {
    url: 'http://localhost:8081/paquetes',
    viewport: { width: 360, height: 720 },
    locale: 'es-AR',
    storage: { 'lockit.token': 'demo', 'lockit.refreshToken': 'demo' },
    touch: true,
    // Its soft gradients weigh a lot, and it is never shown wider than a phone.
    crf: 28,
    before: lockitServer,
    async play(s) {
      const button = (name) => s.page.getByText(name, { exact: true }).last()
      await s.place({ x: 180, y: -60 })
      await s.until('text=Abrir locker')
      await s.hold(2)
      s.roll()
      await s.hold(0.9)
      await s.glide(button('Abrir locker'), 330, 0.9)
      await s.hold(0.4)
      await s.tap(button('Abrir locker'))
      await s.until('text=Confirmar apertura')
      await s.hold(2.2)
      await s.glide(button('Confirmar apertura'), 431, 0.9)
      await s.hold(0.4)
      await s.tap(button('Confirmar apertura'))
      await s.until('text=¡Paquete retirado!')
      await s.hold(1.9)
    },
  },

  /** A real session: every reply comes from the server, on port 6380, and a second client hears the first. */
  carpincho: {
    url: 'about:blank',
    viewport: { width: 400, height: 333 },
    async play(s) {
      await s.page.setContent(TERMINALS)
      const rows = { one: 8, two: 5 }
      const lines = { one: [], two: [] }
      let heard = 0
      const replies = async (n) => {
        while (heard < n) await pause(5)
      }
      const open = (id) =>
        client(6380, (reply) => {
          lines[id].push(...reply)
          heard++
        })
      /** Draws the last lines of a terminal, with a command half typed at the end if there is one. */
      const draw = (id, typing) => {
        const all = typing === undefined ? lines[id] : [...lines[id], PROMPT + typing]
        return s.page.evaluate(
          ({ id, shown, prompt, caret }) => {
            const el = (tag, text) => Object.assign(document.createElement(tag), { textContent: text })
            const drawn = shown.map((text) => {
              const row = document.createElement('div')
              if (text.startsWith(prompt)) row.append(el('i', prompt), text.slice(prompt.length))
              else row.append(el('b', text))
              return row
            })
            if (caret) drawn.at(-1).append(document.createElement('u'))
            document.getElementById(id).replaceChildren(...drawn)
          },
          { id, shown: all.slice(-rows[id]), prompt: PROMPT, caret: typing !== undefined },
        )
      }
      const send = async (connection, id, command) => {
        lines[id].push(PROMPT + command)
        connection.send(command)
        await replies(heard + 1)
      }

      const one = await open('one')
      const two = await open('two')
      one.send('DEL greeting jobs')
      await replies(1)
      lines.one.length = 0
      await send(two, 'two', 'SUBSCRIBE news')
      await draw('two')
      await draw('one', '')
      s.roll()
      await s.hold(0.4)
      const session = ['SET greeting "hola" EX 60', 'GET greeting', 'TTL greeting', 'LPUSH jobs a b c', 'LRANGE jobs 0 -1']
      for (const command of [...session, 'PUBLISH news "goal!"']) {
        for (let n = 2; n <= command.length + 1; n += 2) {
          await draw('one', command.slice(0, n))
          await s.hold(1 / 30)
        }
        await s.hold(0.1)
        const before = heard
        await send(one, 'one', command)
        // The other client hears it too.
        if (command.startsWith('PUBLISH')) await replies(before + 2)
        await draw('one', '')
        await draw('two')
        await s.hold(0.55)
      }
      await s.hold(1.3)
      one.close()
      two.close()
    },
  },
  // Eike in its own test mode (iniciar.ps1 -NoAbrir), on a copy with its own database, on port 8010.
  // People and doctor are made up. `before` starts the day over: every browser counts as another device.
  eike: {
    url: 'http://localhost:8010/dev/',
    viewport: { width: 640, height: 500 },
    locale: 'es-AR',
    scheme: 'light',
    async before(page) {
      const press = (name) => page.getByRole('button', { name }).last().click()
      await page.goto('http://localhost:8010/dev/')
      await press(/Empezar de nuevo/)
      await press('Entrar como médico')
      await press('Sí, atiendo')
      await page.getByText('Dijiste que atendés hoy').waitFor()
    },
    async play(s) {
      const next = s.page.getByRole('button', { name: 'Siguiente', exact: true })
      const field = s.page.getByRole('textbox')
      const write = async (name) => {
        for (const letter of name) {
          await s.page.keyboard.type(letter)
          await s.hold(2 / 30)
        }
        await s.hold(0.2)
        await s.page.keyboard.press('Enter')
      }
      // The secretary's list at five in the afternoon, with the queue half written down.
      await s.page.getByRole('button', { name: 'Entrar como secretaria' }).last().click()
      await s.until('.lista input')
      for (const name of ['Rosa Giménez', 'Juan Pérez', 'Marta Gómez']) {
        await s.page.keyboard.type(name)
        await s.page.keyboard.press('Enter')
        await s.page.clock.runFor(600)
      }
      await s.dress()
      await s.jump((await s.top('.avisos')) - 10)
      await s.place({ x: 420, y: 250 })
      s.roll()
      await s.hold(0.5)
      await write('Pedro Sosa')
      await s.hold(0.7)
      await s.move(next, 0.6)
      await s.click()
      await s.hold(0.9)
      await s.page.context().setOffline(true)
      await s.until('.sin-red')
      await s.hold(1.4)
      await s.move(field, 0.6)
      await s.click()
      await write('Elena Paz')
      await s.hold(0.9)
      await s.move(next, 0.6)
      await s.click()
      await s.hold(1)
      await s.page.context().setOffline(false)
      await s.until('body:not(:has(.sin-red))')
      await s.hold(1)
      // What anyone sees from home.
      await s.page.goto('http://localhost:8010/c/san-martin')
      await s.dress()
      await s.place({ x: -60, y: -60 })
      await s.jump((await s.top('.ticket')) - 34)
      await s.hold(2.4)
    },
  },
  // ChePrecio in the browser (backend on 3000, `npx expo start --web` on 8081), at the size of a phone.
  // Prices and offers are the ones loaded that day, so the figures change from one take to the next.
  cheprecio: {
    url: 'http://localhost:8081/',
    viewport: { width: 390, height: 590 },
    locale: 'es-AR',
    scheme: 'light',
    storage: { tutorial: '{"isAnswered":true}' },
    touch: true,
    crf: 27,
    async play(s) {
      const SEARCH = 'lavarropas drean'
      const washer = s.page.getByText(/Ecoinverter con IA/).first()
      const verdict = s.page.getByText('Está bien', { exact: true }).last()
      await s.until('text=Lo que más bajó hoy')
      await s.hold(3)
      // The carousel of offers, on its fourth card.
      await s.page.evaluate(() => {
        const row = [...document.querySelectorAll('*')].find((el) => el.scrollWidth > el.clientWidth * 3 && /auto|scroll/.test(getComputedStyle(el).overflowX))
        row.scrollLeft = 296 * 3
      })
      // Half-typed searches never answer, so only the results of the whole one are seen.
      await s.page.route(
        (url) => /products/.test(url.pathname) && (url.searchParams.get('search') ?? SEARCH) !== SEARCH,
        () => {},
      )
      await s.place({ x: 195, y: -80 })
      await s.hold(1.5)
      s.roll()
      await s.hold(0.9)
      await s.tap(s.page.getByPlaceholder('Buscá un producto o una marca'))
      for (const letter of SEARCH) {
        await s.page.keyboard.type(letter)
        await s.hold(2 / 30)
      }
      await s.until('text=/Ecoinverter con IA/')
      await s.hold(1.5)
      await s.tap(washer)
      await s.until('text=En otros lugares')
      await s.hold(1.5)
      await s.glide(verdict, 230, 0.8)
      await s.hold(1.3)
      await s.glide(verdict, 672, 1)
      await s.hold(2.4)
      await s.glide(verdict, 800, 0.6)
      await s.hold(1.7)
    },
  },

  // Cuentas claras in its own demo mode, which brings made-up bills and debts and a separate database:
  //   uv run analizador-servicios-web --demo --puerto 8770 --sin-navegador
  // Start it again before each take: the clip marks an alert as reviewed.
  'cuentas-claras': {
    url: 'http://127.0.0.1:8770/',
    viewport: { width: 440, height: 456 },
    // Its header stays fixed, with the notice that the data is made up: the note under the clip says it.
    skip: 146,
    locale: 'es-AR',
    scheme: 'light',
    async play(s) {
      const button = (name) => s.page.getByRole('button', { name }).first()
      const under = async (selector) => (await s.top(selector)) - 146 - 26
      await s.jump(await under('#tit-revisar'))
      await s.place({ x: 330, y: 470 })
      s.roll()
      await s.hold(1.1)
      await s.move(button('Ya lo revisé'), 0.7)
      await s.hold(0.3)
      await s.click()
      await s.hold(1.4)
      await s.move(s.page.getByText('Deudas', { exact: true }).first(), 0.5)
      await s.click()
      await s.until('#rango-monto')
      const title = await under('#plan-tit')
      await s.jump(title)
      await s.hold(0.8)
      const slider = s.page.locator('#rango-monto')
      const track = await slider.boundingBox()
      const max = Number(await slider.getAttribute('max'))
      const amount = (v) => ({ x: track.x + 8 + ((track.width - 16) * v) / max, y: track.y + track.height / 2 })
      await s.move(amount(241_141), 0.6)
      await s.page.mouse.down()
      await s.move(amount(120_000), 0.8)
      await s.hold(1.2)
      await s.move(amount(241_000), 0.8)
      await s.page.mouse.up()
      await s.hold(0.9)
      await s.scroll(title + 246, 0.8)
      await s.move(button('La más chica'), 0.4)
      await s.click()
      await s.hold(1.5)
      await s.move(button('La que más interés cobra'), 0.4)
      await s.click()
      await s.hold(2)
    },
  },

  // Michicho in its own test mode, with made-up animals and a folder of data apart from the real one:
  //   MICHICHO_DATOS=.datos/video MODO_DEMO=1 npx next start -p 3100
  // Every take starts the examples over, so the last transfer to Canela is waiting again.
  michicho: {
    url: 'http://localhost:3100/animales',
    // Almost square, like the space of its card: the amounts are on the right.
    viewport: { width: 520, height: 500 },
    // Its header and its bottom menu stay fixed: the note under the clip says that the data is made up.
    skip: 68,
    below: 80,
    locale: 'es-AR',
    scheme: 'light',
    async before(page) {
      await page.goto('http://localhost:3100/demo')
      await page.getByRole('button', { name: 'Volver a empezar' }).click()
      await page.getByText('Preparando los ejemplos').waitFor()
      await page.getByRole('button', { name: 'Volver a empezar' }).waitFor()
      await page.goto('http://localhost:3100/demo?volver=/panel/aportes')
      await page.locator('li', { hasText: 'Veterinaria El Ceibo' }).getByRole('button', { name: 'Entrar' }).first().click()
      await page.waitForURL('**/panel/aportes')
    },
    async play(s) {
      const see = async (path, y) => {
        await s.page.goto(`http://localhost:3100${path}`, { waitUntil: 'networkidle' })
        // The page shows its parts as they arrive, with timers: until they run it is short and cannot scroll.
        await s.page.clock.runFor(1500)
        await s.dress()
        // On the way down the photos load and push the rest, so the place is looked for again.
        for (let i = 0; i < 4; i++) {
          await s.jump(typeof y === 'string' ? (await s.top(y)) - 68 - 170 : y)
          await new Promise((r) => setTimeout(r, 350))
          await s.page.clock.runFor(200)
        }
      }
      const canela = await s.page.evaluate(() => document.querySelector('main a[href^="/animales/canela"]').getAttribute('href'))
      await see(canela, 116)
      await s.place({ x: 330, y: 500 })
      s.roll()
      await s.hold(1.2)
      const account = await s.page.evaluate(() => [...document.querySelectorAll('h2')].find((h) => /Su cuenta/.test(h.textContent)).getBoundingClientRect().top + scrollY)
      await s.scroll(account - 68 - 16, 1.2)
      await s.hold(1.9)
      // The vet, who is the one that can say the money arrived.
      await see('/panel/aportes', 116)
      const yes = s.page.getByRole('button', { name: 'Sí, llegó' }).first()
      await s.place({ x: 420, y: 470 })
      await s.hold(0.7)
      await s.move(yes, 0.6)
      await s.hold(0.25)
      await s.click()
      await s.until('text=No queda nada por confirmar')
      await s.hold(1.6)
      // Back on Canela's page: the walk starts from the beginning of the path and ends at home.
      await see(canela, '.camino.grande')
      await s.place({ x: 700, y: 700 })
      await s.page.evaluate(() => {
        for (const a of document.getAnimations()) {
          if (!a.effect?.target?.closest('.camino')) continue
          a.pause()
          a.currentTime = 0
        }
      })
      await s.hold(3.6)
    },
  },
  // Edén in its own demo container (`docker run --rm -p 10000:10000 eden-demo`), at the size of a phone. Its
  // notice that the data is made up is left out of the frame: the note under the video says it.
  // The app draws the sky of the real hour, and here it is always a quarter to ten at night.
  eden: {
    url: `http://127.0.0.1:${SIGNAL}/app`,
    viewport: { width: 390, height: 590 },
    locale: 'es-AR',
    scheme: 'light',
    touch: true,
    crf: 27,
    async before(page) {
      await signal.on()
      await page.context().addInitScript(() => {
        const { get } = Object.getOwnPropertyDescriptor(Intl.DateTimeFormat.prototype, 'format')
        Object.defineProperty(Intl.DateTimeFormat.prototype, 'format', {
          get() {
            const { locale, minute } = this.resolvedOptions()
            return locale === 'en-GB' && minute ? () => '21:45' : get.call(this)
          },
        })
      })
      await page.goto(`http://127.0.0.1:${SIGNAL}/ingresar`)
      await page.getByRole('button', { name: 'Responsable del centro' }).click()
      for (const step of ['Elegí un PIN', 'Repetilo']) {
        await page.getByRole('heading', { name: step }).waitFor()
        await page.keyboard.type('284917', { delay: 20 })
      }
      await page.locator('.marco').waitFor({ timeout: 40_000 })
      await page.evaluate(() => navigator.serviceWorker.ready.then(() => null))
    },
    async play(s) {
      const press = (name, exact = false) => s.page.getByRole('button', { name, exact }).last()
      const write = async (text) => {
        for (const letter of text) {
          await s.page.keyboard.type(letter)
          await s.hold(2 / 30)
        }
      }
      await s.page.addStyleTag({ content: '.aviso-demo{display:none!important}' })
      await s.until('text=/^Hola/')
      await s.page.keyboard.type('284917', { delay: 20 })
      await s.until('.hoy-escena .envio-al_dia')
      await s.hold(3)
      await s.place({ x: 195, y: -80 })
      s.roll()
      await s.hold(0.9)
      await signal.off()
      await s.page.context().setOffline(true)
      await s.until('.hoy-escena .envio-sin_senial')
      await s.hold(1.4)
      // A family comes in while there is no signal.
      await s.tap({ x: 195, y: 540 })
      await s.until('text=¿A quién registrás?')
      await s.hold(0.4)
      await s.tap(s.page.getByLabel('Apellido o DNI'))
      await write('Ojeda')
      await s.hold(0.3)
      await s.tap(press('No es ninguna, registrar'))
      const sheet = s.page.getByRole('dialog', { name: 'Datos de la persona' })
      await sheet.getByLabel('Nombre').waitFor()
      await s.hold(0.35)
      await s.tap(sheet.getByLabel('Nombre'))
      await write('Rosa')
      await s.tap(sheet.getByLabel('Edad'))
      await write('34')
      await s.tap(sheet.getByRole('button', { name: 'Guardar y agregar otra', exact: true }))
      // Her daughter goes in off camera.
      await s.page.clock.runFor(600)
      await sheet.getByLabel('Nombre').fill('Uma')
      await sheet.getByLabel('Edad').fill('5')
      await sheet.getByRole('button', { name: 'Guardar', exact: true }).click()
      await s.hold(0.6)
      await s.tap(press(/^Seguir con/))
      await s.hold(0.4)
      await s.tap(press(/elegir dónde duermen/i))
      await s.hold(0.9)
      await s.tap(press(/^Registrar (en|sin plaza)/))
      await s.until('text=/ya está registrada/')
      await s.hold(1.2)
      await s.tap(s.page.getByText('Volver a Hoy', { exact: true }))
      await s.until('.hoy-escena .envio-sin_senial')
      await s.hold(1.5)
      await signal.on()
      await s.page.context().setOffline(false)
      await s.until('.hoy-escena :is(.envio-enviando, .envio-al_dia)')
      await s.hold(0.9)
      await s.until('.hoy-escena .envio-al_dia')
      await s.hold(1.8)
      await signal.off()
    },
  },
}
