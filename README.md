# Maximiliano Cocito, portfolio

Software Engineer. Bilingual (EN default, ES at `/es/`), light and dark themes.
The home page opens with the person (hero, then About), then the final degree project (LockIT!, with the live 3D locker), then the rest of the work.
Thirteen featured projects sit in an asymmetric grid with live previews, and every case study opens with an interactive
piece that replays something true about the project (a queue, a Redis-compatible CLI, a SQL agent, a price check,
a shelter with no signal).

The build writes one HTML file per address (`/es/`, `/work/<slug>`, `/es/work/<slug>`). The app is the same bundle
everywhere; only the head changes, so a shared link and a crawler see the right title, description and language.

Design decisions: see [DESIGN.md](DESIGN.md).

## Run it

```bash
npm install
npm run dev        # http://127.0.0.1:5173
npm run build      # type-check + production build into dist/
npm run preview    # serve dist/ at http://127.0.0.1:4173
npm test           # unit tests: copy rules, ES/EN parity, routes, formatting
npm run e2e        # browser journeys + axe accessibility scan (needs a server running; uses Microsoft Edge)
npm run assets     # raw captures in assets-src/ -> optimized WebP in src/assets/shots/
npm run posters    # re-captures the live 3D scene as posters (needs `npm run dev` running)
npm run clips      # records the project clips from the real projects (scripts/clips.mjs says what each one needs running)
npm run og         # rebuilds public/og.jpg, the social share image
```

Requires Node 20.19 or newer. The browser scripts use the Microsoft Edge that ships with Windows through
`playwright-core`, so no browser is downloaded.

## Checks that run clean today (26 December 2026)

- `tsc --noEmit` with `strict`, `noUnusedLocals` and `verbatimModuleSyntax`.
- 170 unit tests, including: no em or en dashes in any visible string, identical keys in English and Spanish,
  which project names are translated and which are proper names, the language of a visit to the bare address,
  no part of the locker's panel level with its wall, every LCD line fits 16 columns and the 5x7 font, the final project stays out of the work lists, projects
  described from their README never use the first person, the phone number is never published, and the logic
  each piece replays (Faro's incident state machine, carpincho's commands, the auction close, Climax's next visit, the
  ChePrecio cost per year, Eike's queue without internet, the Cuentas claras debt plan, Michicho's vet bill, Edén's tents and rations, the LockIT! hotspots) and the helpers behind the motion details (the marquee wrap, the
  text scramble, the letter weights near the pointer, the sticker bounds, the count-up and the lit words), and the
  contact form's rules and its function, with Resend replaced by a stub, when a project clip plays, how much it weighs and that it has a still and a
  note, whose turn it is to repeat its preview, that everything that waits to be on the screen goes by the latest notice, where the squirrel of the contact form looks, the order of the hero photos
  and of the piles of event photos, and that every photo exists and is described in both languages.
- 194 end-to-end checks against the production build: navigation in page order, the 3D scene loading only when the
  final project gets close, the orange LockIT! button within reach all along its chapter, the thirteen featured cards in order, the two animations that live in their own page, every toolbox group visible, the HTML served for each
  address, theme and language switching (no text or label stays in the language before), the command palette, 404, reduced motion, print, every case rendering its
  piece, a piece that keeps its state through a language switch, no horizontal scroll on a phone (every featured
  case at 375 px), the contact form on a desktop and on a phone (errors, failures, the door that shuts when a message
  goes out, and the squirrel that peeks over it), the project clips (mouse, keyboard, phone, reduced motion, nothing downloaded early; on every
  project page that has one and in the LockIT! chapter, with their pause button), the previews taking turns to play
  again, the hero photos (order, pause, reduced motion), the award folders (tabs, keyboard, three window sizes) and
  their piles of photos (button, drag, video), and axe (WCAG 2.1 A and AA) on home in both themes, in Spanish and on seven case pages.
  A 403 from the GitHub API (60 requests an hour per IP) is not counted as an error: the site falls back to its
  snapshot of recent repos.
- Lighthouse was last run on 7 November 2026, before the two redesigns (accessibility, best practices and SEO at
  100 then). It needs a browser with a GPU: in Edge or Chrome, open DevTools, pick the Lighthouse tab and run it
  on the production build.

## Deploy (Vercel)

1. Import the repository in Vercel. Framework preset: Vite. No extra config is needed (`vercel.json` handles SPA rewrites, security headers and asset caching, and `api/` becomes functions by itself).
2. Set `VITE_SITE_URL` to the final domain, for example `https://example.com`, with no trailing slash. This turns on canonical and hreflang tags, absolute Open Graph URLs and `sitemap.xml`.
3. For the contact form, set `RESEND_API_KEY` to a [Resend](https://resend.com) key with sending access and redeploy. Create the Resend account with the address in `src/content/site.ts`: without a verified domain, Resend only delivers to the account's own address. Without the key the form says it could not send and offers the email instead.
4. Recommended: in the project's Firewall, add a rate limit rule for `/api/contact`.

`npm run dev` and `npm run preview` do not run `api/`, so there the form always takes the "could not be sent" path. The unit tests call the function directly and the end-to-end checks answer in its place.

## Where things live

| Path | What |
| --- | --- |
| `src/content/` | Every visible string (EN and ES), projects and toolbox. Edit here to change copy. |
| `api/contact.ts` | The function behind the contact form. Its rules are shared with the page in `src/lib/contact.ts`. |
| `src/three/` | The locker scene: GLB loading, door pivots, LCD texture, scroll-driven camera. |
| `src/components/` | Sections of the page. Each has its own stylesheet next to it. |
| `src/pieces/` | One interactive piece per case study, each in its own chunk (`registry.ts`). Their logic lives in `src/pieces/logic/` and is unit tested. |
| `src/styles/` | Design tokens, base styles and shared layout. |
| `public/models/lockit.glb` | The locker, exported from Blender and optimized. |
| `scripts/optimize-assets.mjs` | Turns raw captures from `assets-src/` into optimized images. |

## Re-exporting the 3D model

The model is exported from the original Blender file with Blender running headless. See the comments at the top of `scripts/export-locker.py` for the exact command.
