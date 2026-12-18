# V0.8 development checklist
- [x] A · Lighting, sound, startup and progression
- [x] B · Market pricing and customer budgets
- [x] C · Live layout, shelf upgrades and checkout positions
- [x] D · Decor, finishes, storefront and appeal
- [x] E · Simulation, migration, Chromium interaction and software-rendering checks

## Landscape walkthrough
These captures come from the running game in touch-enabled Chromium. The test starts with a saved closing shift, one cashier and three tickets.

[Loading](loading.jpg) · [Employee at the register](employee.jpg) · [Manual handoff](queue.jpg) · [Prices](prices.jpg) · [Decor](decor.jpg) · [Floor preview](preview.jpg) · [Storefront preview](shopfront.jpg) · [Mixed awning](mixed.jpg) · [Placed cactus and tiles](custom.jpg) · [Upgraded shelf](upgrade.jpg)

The walkthrough checks a manual price change, preview cost, placement and persistence of the selected finishes. The employee capture waits until a scan registers.

## Verification record

- 41 simulation tests passed. The production build runs TypeScript and Vite. Vite warns about the large entry chunk.
- The existing startup, day, visual, team, operations, save, update and feedback browser suites passed over the course of development. The save test and alpha walkthrough use separate ports. Browser checks use software-rendered Chromium with landscape touch emulation. The full set was not repeated after each change.
- The mixer walkthrough verified master, music and effects at 80%, 50% and 72%, resumed a suspended AudioContext on a tap, restored brightness after reload, continued customer traffic in Edit and left the old V0.7 key intact. The save walkthrough covered V0.6 migration, export, import, canceling reset and the janitor.
- V0.8 uses a separate save key. V0.7 prices become manual, legacy levels 1–40 retain their progress, and duplicate fixture IDs are rejected. Tier 1 keeps each display’s existing capacity. The Puppy pantry holds 9, 12, 20, 30 and 40 units at successive tiers.
- Two simulated lanes settled 600 tickets through 100 mid-scan reloads. Duplicate and out-of-order payment attempts failed. This covers accounting, not dense crowd movement.
- Thirty simulated days of one Dog Food box per day with six guaranteed one-item customers, no tips and no reward claims remained profitable each day. The shop reached level 6 at 1,710 XP. This is a sell-through scenario, not a forecast of neighborhood demand.

## Rendering measurements

The same populated 960 × 540 shop fixture ran sequentially on this cloud machine. The measurement covers 60 animation callback intervals after five warmup intervals. The V0.7 build came from an isolated archive of ab8691c. Both builds received the same V0.7 save.

| Build | 3D buffer width | Animation callbacks per second |
| --- | ---: | ---: |
| V0.7 | 960 | 5.57 |
| V0.8 Medium | 800 | 6.30 |

The adaptive buffer trades sharpness for less pixel work. This comparison uses different internal resolutions. Another V0.8 run before adaptation measured 6.83 at 960 pixels, so these short runs do not establish a consistent speedup. The previously reported 7.9 was from a different session. No Android hardware or WebView measurements have been made.

## Scope and remaining work before release

- [ ] Test physical Android audio levels, clipping, background resume, sustained rendering and touch accuracy on several devices.
- [ ] Stress dense traffic on expanded layouts, validate perimeter counters, and refine movement around queues. The first-person view stages the actual waiting customers in a dedicated checkout scene.
- [ ] Continue pet and employee animation polish, additional mailbox letters and daily activities. Exercise low-demand and high-wage economy scenarios over longer campaigns.
- [x] The landscape touch test bought and refunded a shelf, upgraded a second shelf, undid storage and confirmed the same ID, tier and cash after reload. Undo protects later sales and stock changes.
- [x] Live edits currently cover shelves and decor. Workstations, pet supplies, sales and expansion are morning activities. Storage requires an empty shelf.
- [x] Mix signs, facades, awnings, entrance trim, window boxes, outdoor plants and lights independently. Themes include all seven parts. The override test combines a strawberry storefront and a moonlit awning.
- [ ] Check each individual decoration and finish on device. Keep V0.6 deployed and PR #6 unmerged until approved.
