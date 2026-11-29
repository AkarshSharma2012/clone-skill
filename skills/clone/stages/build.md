# Build

Reads `replica/recon.md`, `plan.md`, `architecture.md`, `design/`. Builds in `app/`. Updates the `clone` column of `features.csv` and keeps `replica/build-log.md`.

## Rules

- Clean room: every line written fresh from the recon and specs. Never paste the original's HTML, CSS, JS, SVGs, images or copy, never load from its domain or CDN.
- Your words: every label, empty state and message written fresh.
- Tokens only: no raw colours or sizes in components.
- Before any new kind of install (`npm`, `cargo`, `pip`), say what will run. Prefer `npm install --ignore-scripts` for unfamiliar packages.
- Logos, photos, copy: placeholders or original work unless the user owns the originals.

## 1. Shell

Routing or screens for the whole inventory (stubs fine), the layout, tokens wired, primitives built once in isolation (a `/design` route or a test page) and screenshotted. Seed data so screens show something real. Commit.

## 2. Vertical slice

The core loop end to end before anything else. Ugly is fine, working is the point. Use a fake data layer with the same function signatures if the backend is not ready.

## 3. Screen by screen, part by part

For each screen in build order:
1. Read its recon row and look at the reference for layout and hierarchy, not pixels.
2. Build with the primitives and real data.
3. Every state: empty, loading, filled, error, no permission, long content, first run, phone and desktop widths, both orientations on mobile.
4. Feel: motion with weight, sounds and haptics where a real object would give them, gestures that map to the physical action.
5. Basics: semantic markup, labels, keyboard reachable, visible focus, alt text.
6. Update `features.csv` (`yes` or `partial` with a note).
7. Screenshot at the reference viewport into `replica/clone-screens/`.
8. One commit per screen or feature.

## Backend (only when the plan needs it)

- Official APIs with the user's own keys. The user creates accounts and keys. Write `.env.example` with names only.
- Auth: email verification, reset, OAuth with the user's own apps, http-only cookies, real account deletion.
- Database: checked-in migrations, access rules tested with a second user, realistic fake seed data, backups on.
- Payments: Stripe Checkout and Customer Portal in test mode, signed idempotent webhooks, status stored server-side, one-click cancel.
- Email and jobs: Resend or Postmark from the user's domain, jobs with retries, times in UTC.
- Security: secrets only in env, server-side validation on every route, auth on every read and write, rate limits on auth and sends, signed webhooks, upload limits, no user data in URLs or logs, `npm audit`.

## Native and system access

When the app needs OS features (now playing, notifications, sensors, widgets), use the platform's real APIs and permission flows. Deep-link to the exact settings page, recheck permission when the app resumes, and offer a demo mode so setup never dead-ends.

## Done, per screen

Every state, both widths, keyboard path works, no console errors, no borrowed copy, `features.csv` updated, screenshot saved. Log anything bigger than it looked in `build-log.md` and say so in chat.
