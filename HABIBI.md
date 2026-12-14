# Habibi

[Enter the shared room](https://habibi.balagan.live/) · [Balagan](https://balagan.live/)

Behavior reviewed on 15 December 2026 against the personal affection and crowd activity update.

Habibi is a free, first-person pet room. Everyone watches the same three pets, but each viewer controls their own camera. There is no entry fee, round timer or defeat screen. You can quietly watch, explore, take photos, chat or vote for activities. Signed-in viewers can earn up to **30 permanent Balagan tokens per reward day**.

## Entering and leaving

- Habibi attempts a silent Balagan sign-in once per browser tab session. If no account is available, the room opens for a guest. Use **Sign in** in the menu to connect an account.
- Guests contribute to the crowd, can chat and vote, and can keep a local pet journal. Guest time does not earn tokens or transfer to a signed-in account.
- **Invite friends** shares the public home URL through the device share sheet, clipboard or a manual copy prompt. Old room parameters no longer select separate rooms.
- A second connection with the same identity replaces the first. The older tab displays “Active in another tab.” The count represents connected identities, not a verified count of unique people.
- Switching tabs or backgrounding the browser signals departure. Returning to a visible tab reconnects. **Leave Habibi** explicitly closes the visit and returns to Balagan.
- The room runs independently of any one player. Emptying the room clears its active simulation, votes and queue. Saved chat, sightings and account progress have separate lifetimes.

## Controls

| Intent | Desktop | Phone or tablet |
|---|---|---|
| Look around | Drag the scene | Drag outside the controls |
| Walk | WASD or arrow keys | Drag the visible lower-left joystick and release to stop |
| Follow a pet | Click the pet | Tap the pet |
| Zoom | Wheel or +/− controls | Pinch |
| Return to the pets | Menu → Find pets | Same |
| Chat | Enter text and press Enter or Send | Tap the input, then Send or the keyboard send key |
| Music | Top bar or menu | Same |

Find pets recenters the view and cycles through the animals. Selecting the followed pet again or tapping empty space releases follow. Starting joystick movement also releases follow. The player normally has no visible body. During a swarm, the pets approach the camera and cling to the visible arms and torso.

**Quality** controls render resolution. Auto caps the device pixel ratio at 1 on narrow screens and 1.6 otherwise. Low, medium and high use 0.75, 1 and 2. **Gentle movement** reduces scene transitions and suppresses the close-up swarm and automatic heart focus. These preferences are local.

Music loops from [public/habibi.mp3](public/habibi.mp3) at 30% initial volume. The browser may require a gesture before playback. The client retries on interaction and remembers an explicit pause and volume. Use Play to resume. A zero-volume setting returns to 30% when Play is pressed.

## Who lives here

Two resident species stay for the month. At the monthly boundary, the second resident becomes the first and a new second resident joins. The visitor changes every four hours among the remaining four species. All four appear during the six daily visitor slots, so some return. Breed and coat are chosen with each slot and stay with that animal across scenery changes.

The schedule uses a clock shifted by 2 hours 55 minutes. In UTC+3, visitor changes fall at **00:05, 04:05, 08:05, 12:05, 16:05 and 20:05**. The journal countdown refers to the third pet. It does not measure a viewer’s remaining time.

| Species | Breeds and number of coats | Total |
|---|---|---:|
| Cat | Calico 3, Scottish Fold 4, Siamese 4 | 11 |
| Dog | Shiba Inu 4, Pembroke Corgi 4, Golden Retriever 4 | 12 |
| Otter | Sea Otter 3, Asian Small-Clawed 3, Giant River Otter 2 | 8 |
| Red panda | Himalayan 3, Styan’s 3, Cinnamon 3 | 9 |
| Guinea pig | American 4, Abyssinian 4, Peruvian 4 | 12 |
| Squirrel | Eastern Gray 4, Eurasian Red 3, Japanese Dwarf Flying (Momonga) 3 | 10 |
| **6 species** | **18 breeds** | **62** |

Cinnamon uses a rare one-in-50 selection branch when a red panda is chosen. The schedule is deterministic, so refreshing the browser cannot reroll a pet.

### Journal, photos and alerts

A sighting is keyed by species, breed and coat. The pet’s projected center must remain inside the visible camera frame for more than five seconds. This is a framing check, not an occlusion test. Hiding the tab clears unfinished sightings. Signed-in sightings are stored in D1. Guest sightings, visited places and seen activities use browser storage. The signed-in journal loads the account’s sightings.

Save photo renders the scene to a PNG without the interface or sponsor image. Share photo uses device file sharing when supported and otherwise downloads the image. Optional alerts use browser notification permission for activity increases while the client is running.

## Eight environments

The scenery changes every **three minutes** on a shared schedule. Each 24-minute block visits all eight variants once. Order can change between blocks. Joining midway does not restart the clock.

| Environment | What to look for | Movement layout |
|---|---|---|
| Living room | Window seat, wood floor and patterned rug | Living |
| Bedroom | Bed, pillows, bedside lighting and wardrobe | Bedroom |
| Bathroom | Recessed tub, bath mat and toiletries | Bath |
| Park and pond | Trees, pond, reeds and paths | Park |
| Lakeside camp | Sunset, pier and string lights | Lake |
| Glasshouse | Arched ribs, hanging plants and pond | Park |
| Snow cabin | Fireplace and snowy woodland view | Living |
| Seaside cottage | Coastal window view and blue furnishings | Living |

The eight visual variants share five underlying movement layouts. Pets use species-aware routes, reserved destinations and separation adjustments. Only otters can take water routes. Furniture can provide landing surfaces. The scene renderer adds layered fur, procedural materials, contact shadows and repeated geometry. The camera checks obstacles and nearby pets when positioning and walking.

## How the crowd changes behavior

These are the normal action choices. A vote can temporarily override them. An unlocked action is a possibility, not a guarantee that every pet performs it immediately.

| Connected viewers | Normal activity |
|---:|---|
| 1 | Sleep, sit, stretch and walk |
| 2 | Feeding |
| 3–4 | Hopping |
| 5–7 | Playful runs |
| 8–11 | Furniture jumps where paths permit |
| 12–19 | Waving |
| 20–99 | Dancing |
| 100–499 | A seven-second coordinated dance window every 75 seconds when no group activity is running |
| 500+ | Swarm after two uninterrupted minutes at or above 500. Falling below 500 resets the hold |

The on-screen hint shows the number of people needed for the next activity. These thresholds do not change token earnings.

## Personal affection

The first resident reacts to each viewer individually. This clock follows a continuous visible connection, carries across scenery changes and restarts on departure or disconnection. Wallet minutes follow their own daily rules. The pet uses reachable positions and returns to shared motion after a response. Group dance windows and swarms take priority.

| Time together | Personal response |
|---|---|
| Arrival | Notices the viewer and tilts its head |
| 30 seconds | Looks toward the viewer |
| 1 minute | Approaches |
| 3 minutes | Waves |
| 5 minutes | Sits nearby |
| 10 minutes | Follows briefly, then occasionally follows again |
| 15 minutes | Nuzzles |
| 30 minutes | Settles for a nap nearby |

## Live chat and pet votes

The lower-right composer stays open. Text and all eight reactions share one feed. An accepted emoji can cue a private response with a 12-second cooldown. Messages and eligible group votes still count during that cooldown. All reactions remain available to solo viewers. Water play needs an otter in the park, glasshouse or lakeside camp.

| Reaction | Personal | Group | Minimum viewers for group |
|---|---|---|---:|
| ❤️ | Look toward you | Gather and sit | 2 |
| 👋 | Wave | Wave | 12 |
| 🍎 | Approach food and eat | Eat | 2 |
| 💤 | Settle down | Sleep | 2 |
| 🎵 | Sway | Dance | 20 |
| 🐾 | Follow briefly | Explore | 2 |
| 💦 | Otter splash | Otter water play | 2 |
| 🎾 | Chase the ball | Group chase | 5 |

An eligible reaction starts a two-minute voting window. Each connected identity counts once per activity. The required vote count is set when that vote opens.

| Crowd when voting starts | Distinct votes needed |
|---:|---:|
| 1–5 | 1 |
| 6–20 | 3 |
| 21–100 | 5 |
| 101–1,000 | 15 |
| 1,001–10,000 | 40 |
| 10,001+ | 100 |

Activities enter the queue in the order they reach their vote target. Up to three may wait. A running or queued activity cannot be added twice. Each activity runs for up to 60 seconds, followed by a 30-second gap. At most three start in a rolling ten-minute period. The server checks eligibility again before starting and can stop an activity if eligibility changes. A full queue does not automatically promote a waiting vote when space opens. Another eligible reaction must trigger the check.

### Message lifetime and moderation

- The room retains the latest **15 accepted messages**, including emoji, across scene changes, reconnects and room restarts. No time-based expiry applies. The visible overlay clips older lines to fit the screen. There is no scrollback.
- D1 assigns insertion order. On the 16th insert, the oldest row and any associated report copy are deleted by the database trigger. The room also trims its in-memory feed to 15.
- Text is trimmed and limited to 80 UTF-16 code units. The server rejects empty messages, certain control characters, common URL prefixes and a blocked-word pattern. This is a basic filter and does not guarantee safe content.
- The rate limit is ten chat, reaction or report attempts per connection in five seconds. Rejected messages show feedback. Text clears on server acknowledgement.
- The message options menu offers Mute and Report. Mute hides a display name locally for the current page. Report stores a copy while the original is retained. There is no emoji-only view.

## Automatic token credits

Entry is free. Only signed-in public attendance qualifies. Open the menu and scroll to the wallet under the journal. **Each tier credits automatically once per account per day** when both requirements are met. No button is required. A five-second notification shows confirmed credits and combines amounts arriving together.

| Viewers required | Continuous crowd hold while present | Total active minutes that day | Tokens | Cumulative if all credited |
|---:|---:|---:|---:|---:|
| 3 | 1 min | 5 | 1 | 1 |
| 10 | 2 min | 10 | 1 | 2 |
| 30 | 3 min | 20 | 2 | 4 |
| 100 | 5 min | 30 | 3 | 7 |
| 500 | 5 min | 45 | 5 | 12 |
| 1,000 | 10 min | 60 | 8 | 20 |
| 10,000 | 10 min | 90 | 10 | **30** |

- Active time accumulates across visits within the reward day. Quiet watching counts. There is no requirement to chat, vote or move. Attendance is based on the visible client connection and heartbeats.
- Holds run simultaneously. Falling below a threshold or disconnecting resets its unfinished hold. A completed hold stays qualified for that day, even if the crowd shrinks before the time requirement is met.
- A gap of five minutes or more starts a new visit record. Explicitly leaving also closes the visit. Neither discards the day’s accumulated minutes.
- At **00:05 UTC+3** the reward day changes. Eligibility and daily counters reset. Credited rewards remain in the Balagan wallet without expiry. There is no shared daily prize pool.
- The wallet uses a unique grant key for each account, day and tier. The server retries failed credits after ten seconds while connected. Pending eligibility resumes on a same-day return. The wallet rejects prior-day requests after rollover.

**Example.** You spend three minutes with 12 viewers, then leave. You completed the holds for both the 3- and 10-viewer rewards. Returning later the same day for seven minutes alone brings your total to ten. The first token arrives at five total minutes and the second at ten. Staying alone for another hour cannot qualify you for the 30-viewer hold.

## Sponsorship

Each scene uses a framed wall picture or outdoor sign. On scene decoration the client requests the Balagan game image feed, makes a weighted selection and draws the first campaign image. Artwork remains when no campaign is available or loading fails. Expiry restores the artwork. There is no separate ten-minute refresh timer.

A periodic visibility check considers the camera, board position and intervening geometry. An eligible visible placement records one impression for that loaded campaign instance. Tap the board or use **Open sponsor** to open its destination in a new tab. Click and impression events use JSON. The local simulation skips sponsor loading.

## Implementation and operations

| File | Responsibility |
|---|---|
| [src/worker/app.js](src/worker/app.js) | Hono routes, Balagan authentication, shared Home Durable Object, chat, attendance and automatic credits |
| [public/world.js](public/world.js) | Shared clock, roster, scene schedule, activity selection and swarm |
| [public/engine.js](public/engine.js) | Breed palettes, action weights, movement and paths |
| [public/affection.js](public/affection.js) | Viewer-specific attendance cues, approaches and emoji responses |
| [public/pets.js](public/pets.js) | Three.js client, fur, camera, inputs, audio, journal, sponsor and WebSocket lifecycle |
| [public/habitat.js](public/habitat.js) | Procedural scenery, instancing, textures and contact shadows |
| [public/index.html](public/index.html) | Served controls, menu and responsive layout. Keep the root HTML copy synchronized |
| [schema.sql](schema.sql) and [chat.sql](chat.sql) | D1 sightings, visits, reports, chat and retention trigger |
| [wrangler.json](wrangler.json) | Worker assets, domain, ROOM, DB, HUB and WALLET bindings |

The Worker serves the game and exposes `/auth/start`, `/auth/callback`, `/status` and `/live`. The hub can cache the room status for ten seconds. The production socket requires the Habibi origin. A single named public Durable Object broadcasts updates approximately once per second. The client pings every five seconds. The server removes stale connections after about 16 seconds. An unexpected close normally retries after three seconds while visible. Replacement by another tab uses close code 4001 and stops automatic retry.

The room periodically saves signed-in progress and saves again on disconnect. The account’s reward state lives in Durable Object storage. Visit summaries, sightings and chat live in D1. The separate Balagan wallet Worker handles the final grant at `/habibi`. Keep both reward tables and the day boundary synchronized when changing payouts.

### Verification checklist

Run `pnpm run check` for the Node tests, client syntax check and Wrangler dry run. Apply the base schema before the chat schema when provisioning an empty database. A dry run does not apply D1 schema changes.

1. Open a guest window and a signed-in window. Verify shared scenery, independent cameras and guest reward exclusion.
2. On touch hardware, confirm walking changes position, pinch zoom works, the composer stays clear of the joystick and music resumes after a gesture.
3. In an isolated room, send all eight reactions plus text. Reconnect and verify retention. Insert message 16 and confirm the oldest message and its report disappear.
4. Test partial and completed holds, backgrounding, duplicate tabs, wallet retries and the daily boundary with a controlled clock.
5. Check every environment at phone and desktop sizes. Use a test campaign for clicks and impressions. Avoid generating paid metrics during testing.

A simulation is available only on localhost or 127.0.0.1 with `?demo`. It does not verify production chat, authentication, attendance, payouts or real crowd capacity. The high crowd thresholds are configured behavior, not a load-test result.
