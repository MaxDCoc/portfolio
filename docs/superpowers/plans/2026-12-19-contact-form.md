# Contact Form Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A contact form inside the locker whose messages reach Max by email.

**Architecture:** `src/lib/contact.ts` holds the rules (no imports). `api/contact.ts` is a Vercel function that validates with them and calls Resend over HTTP. `ContactForm.tsx` validates with the same rules, posts JSON and reports up, so `Contact.tsx` can close the door.

**Tech Stack:** TypeScript, React 19, Vercel Functions (Web `Request`/`Response`), Resend REST API, Vitest, playwright-core.

**Spec:** `docs/superpowers/specs/2026-12-19-contact-form-design.md`

## Global Constraints

- Limits: name 100, email 254, message 4000 characters.
- No new dependency. `fetch` to `https://api.resend.com/emails` with `from`, `to`, `reply_to`, `subject`, `text` and an explicit `User-Agent` (Resend rejects requests without one).
- `from` is `Portfolio <onboarding@resend.dev>`; `to` is `SITE.email`.
- Relative imports in `api/` use the `.js` extension, which Node needs once Vercel compiles the file.
- Both languages, no em or en dashes, no phone number.
- Radius 10px for fields, pills for buttons. Label above, error below. Reduced motion honored.

## Review Focus

- A static host answers `POST /api/contact` with the home page and status 200: the form must not call that a success.
- A browser autofills the trap field: the person must see a failure, never a false "sent".
- A name with line breaks must not break the subject line.
- A 4000 character message makes a `mailto:` too long for Windows: the link must still open.
- Keyboard and screen reader: nothing behind a closed door can take focus.

---

### Task 1: Rules and function

**Files:** Create `src/lib/contact.ts`, `api/contact.ts`, `tests/contact.test.ts`. Modify `tsconfig.json` (include `api`), `.env.example`.

**Interfaces:** Produces
- `type Field = 'name' | 'email' | 'message'`, `type Problem = 'required' | 'invalid' | 'tooLong'`, `type Draft = Record<Field, string>`, `LIMITS: Record<Field, number>`
- `checkDraft(input: unknown): { ok: true; draft: Draft } | { ok: false; problems: Partial<Record<Field, Problem>> }` (returns trimmed values, name on one line)
- `mailtoFor(to: string, draft: Draft): string` (leaves the body out when the link would pass 1900 characters)
- `sendDraft(draft: Draft, trap: string, lang: string): Promise<boolean>` (true only for a JSON `{ ok: true }`)
- `POST(request: Request): Promise<Response>`; the trap travels as `website2`

- [x] Tests for `checkDraft`, `mailtoFor`, `sendDraft`, then for `POST` with `fetch` and the key stubbed: 415 not JSON, 413 over 20000 characters, 400 broken JSON, 422 with problems, 422 trap, 503 no key, 502 when Resend refuses or is unreachable, 200 with the exact payload sent.
- [x] Run: FAIL, modules missing. Implement. Run: PASS.
- [x] Commit.

### Task 2: Form in the locker

**Files:** Create `src/components/ContactForm.tsx`. Modify `Contact.tsx`, `contact.css`, `ui.ts`, `print.css`, `e2e/smoke.mjs`.

**Interfaces:** Produces `ContactForm({ onSent }: { onSent: (draft: Draft) => void })`.

- [x] e2e checks first, with `/api/contact` answered by the test: empty submit shows three errors and focuses the name; a success closes the door and names the sender; a failure keeps the text and offers the email; a 200 that is HTML counts as a failure.
- [x] Copy in both languages, component, styles. `doorLabel` is unused and goes away.
- [x] Build, run e2e: PASS. Commit.

### Task 3: Project count and docs

- [x] Test: the work lead names the number of featured projects in both languages. FAIL ("Ten", "Diez"). Fix to "Eleven", "Once". PASS.
- [x] DESIGN.md section 18 and the README deploy steps. Commit.

### Task 4: Verify

- [x] `npm test`, `npx tsc --noEmit`, `npx vite build`, e2e, and the compiled function run in Node. (`vercel build` needs symlink rights on Windows, so it was not run.)
- [x] Look at it in the browser: dark, light, phone width. Review the diff.
