# Habibi

A shared, first-person pet home at https://habibi.balagan.live. The Hono Worker serves a Three.js application derived from the supplied only_pets demo. Static assets live in public/. The original starter React app is unused. Use pnpm install --frozen-lockfile, pnpm test, pnpm run build (Wrangler dry run), pnpm dev and pnpm deploy. Run wrangler types after binding changes. Apply schema.sql to the bound D1 database before first use.

## Layout
- public/pets.js includes the bundled Three.js renderer, procedural pet models, scene details, input, overlays and audio controls. No image or model downloads are required for pet geometry. A paid wall frame uses the active Balagan campaign feed.
- public/engine.js contains the reference movement functions, breed definitions and environment geometry. public/world.js schedules the three occupants and eight environment variants. Both the simulation and server import this code.
- src/worker/app.js manages Balagan code exchange, authenticated sessions, room WebSockets, reactions, reporting, journals and public-only rewards. Each room uses one Home Durable Object. D1 stores observations, reports and session history. The service-only wallet binding uses a unique grant per account, day and tier.
- /?demo is local and simulated. /?room= followed by a 32-character lowercase hex room ID is private. Neither pays. /status supplies the homepage with public attendance.

## Time and awards
The day changes at 00:05 UTC+3. There are two overlapping resident terms, six daily four-hour visiting slots, three-minute site changes and at most three pets. The daily visitor pool excludes both residents. A disconnect stops credit and interrupts an incomplete crowd hold. Returning within five minutes resumes the session. A new session preserves same-day attendance. Explicit exit ends the session. Crowd holds and active minutes may qualify separately within a day. Claim before rollover. The seven awards are 1/1/2/3/5/8/10 tokens. No shared daily budget.

## Operational boundaries
One room coordinator currently broadcasts once per second. It has not been capacity tested for large audiences. Demo presets are not a load test. Private rooms use unlisted links. Moderation is basic filtering, mute, report and an emoji-only view. Reports require human review. Device and browser notification settings affect alerts. Do not treat the mock wallet tests as a production payout.
