# Plan: better, stack, design

Reads the Study output. Writes `replica/fixes.md`, `replica/architecture.md`, `replica/direction.md` (when the user wants a new look), `replica/design/`, and `replica/plan.md`.

## A. Make it better (gap analysis)

A straight copy has no reason to exist. Find what the original's users hate, in their own words.

- Never fabricate reviews, quotes, ratings or counts. Every quote is verbatim and linked. If a source cannot be reached, say so.
- Read pages like a person. Official feeds are fine within their terms: Apple's review RSS (`https://itunes.apple.com/us/rss/customerreviews/id=<APP_ID>/sortBy=mostRecent/json`), the Hacker News Algolia API, Reddit's official API.
- Collect into `replica/reviews.csv` (`source,url,date,rating,text`) from the stores, G2/Capterra/Trustpilot, Reddit ("X alternative", "switched from X"), HN, the original's feature board and changelog. Read the 3 and 4 star ones too.
- Rank: `python scripts/reviews.py replica/reviews.csv --out replica/feedback.md` (themes in `scripts/themes.json`, edit per category). Read the unmatched low ratings by hand.
- Write three lists: what they hate, what is missing, what is unsolved. Thin themes (under 3 reviews or one source) are labelled thin.
- **Better list**: 3-7 items, evidence times how cheap to fix. Each becomes a row in `features.csv` with `original` = `no`. The user's own wishes come first.

## B. Stack and architecture (template `templates/architecture.md`)

- The user's `--stack` or request wins. Otherwise the simplest thing that fits: static site or Vite for websites, the requested engine for games, a native-capable shell (Capacitor, Tauri, Electron, .NET, Swift) when the app needs system APIs (media sessions, notifications, sensors). Local storage or SQLite and no accounts are valid.
- With a backend: Postgres (Supabase or Neon), one database, no microservices. Every table gets `id`, timestamps, an owner column, decided `on delete` rules, indexes on foreign keys and filter columns, check constraints for status, `timestamptz` in UTC, money as integer cents, and access rules (RLS or one authorisation check per query).
- API table per flow: `method path | does | who | input | output | flow`, plus webhooks and scheduled jobs. Official public APIs with the user's own keys only.
- One line each on the parts that bite: time zones, idempotency, races, rate limits, offline, permissions on the target OS.
- Build order: vertical slice of the core loop first, then must-haves by area, then should/could, then the better list.

## C. Direction and design

When the user describes a look, the clone matches features and flows, not the original's appearance.

- `replica/direction.md`: the user's words, then concrete rules (materials, palette, type, motion, sound, density, signature details) and 2-3 reference products as inspiration only.
- Measure, do not guess: colour roles (bg, surface, border, text, text-muted, accent, on-accent, danger, success), type scale, spacing base (4 or 8), radius, shadow, motion, layout widths and breakpoints.
- `replica/design/tokens.json` (template `templates/tokens.json`), then `tokens.css`. Components use tokens, never raw values. Add a `pairs` list and run `python scripts/contrast.py replica/design/tokens.json`. AA is the floor (4.5:1 body, 3:1 large text and focus rings).
- `replica/design/components.md`: every component with variants, sizes, every state (default, hover, pressed, focus, disabled, loading, on/off, error, empty), tokens, accessibility and where it is used.
- Never take logos, icons, illustrations, photos, sounds, licensed fonts or copy. Use open icon sets, open fonts with the same job, and fresh words.

### Customisable means a real settings system

Every visual choice is a token (colours, materials, sizes, motion speed, sounds). Ship 4-6 polished presets plus Custom, a live-preview settings panel, import and export as JSON, behaviour options, and settings that persist. Defaults look finished with zero setup.

## D. plan.md

Scope (must-haves first), architecture summary, acceptance criteria per feature, the better list, the parts list seed for the detail loop, and the check targets. With `--plan-only`, stop here and wait for approval.
