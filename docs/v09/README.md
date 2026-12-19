# Oh! Pets V0.9 playtest

The captures below are from the running Babylon.js production build in Chromium with landscape touch emulation. The tests use a mixture of New Game, migrated saves and seeded shop states to reach specific interactions. Keep the separate V0.6 Alpha unchanged.

## Playtest checklist

- [x] Start a new game with ₱2,000, a regular counter and the Dog Food license. Continue an existing shop with its saved balance.
- [x] Prepare without advancing time. Open at 08:00, pause in management panels, stop arrivals at 21:00 and complete the last transactions before reviewing the receipt.
- [x] Collapse and expand the shortcut menu. Inspect the daily reward, level, rating and six Notebook tabs.
- [x] Order stock, check the delivery countdown and arrival signal, select a compatible carton, hold a shelf row and confirm a price change.
- [x] Swipe between displays, tap the room outside the shelf and swipe directly through a spill.
- [x] Serve regular and Express queues. Check the next customer moves forward and the till stays open.
- [x] Review optional closing jobs, profit, cash spending and the next-day preview. Advance only by pressing End the Day.
- [ ] Owner review and physical Android testing, particularly sustained performance, notification levels, camera sensitivity and fast successive touches.

## Shop and daily activities

| Main HUD | Settings |
| --- | --- |
| ![Expanded shop menu and morning HUD](hud.jpg) | ![Settings at 873 by 393](settings.jpg) |
| ![Seven real-calendar rewards](daily.jpg) | ![Neighborhood reputation](reputation.jpg) |
| ![Notebook product album](album.jpg) | ![Preparation with delivery and floor spill](shop.jpg) |

## Stocking and cleaning

| Carton in hand | Stocked row |
| --- | --- |
| ![Ready to stock Puppy pantry](stock.jpg) | ![Shelf after holding down on a row](stocked.jpg) |
| ![Confirm a new price for Pup Crunch](price.jpg) | ![After a horizontal swipe to the next shelf](swiped.jpg) |
| ![Shop before cleaning](shop.jpg) | ![After swiping through the spill](clean.jpg) |

## Checkout and close

| Regular lane | Next customer |
| --- | --- |
| ![Employee at the register](cashier.jpg) | ![Taking over with three shoppers in line](long-line.jpg) |
| ![Cash drawer](drawer.jpg) | ![Shoppers finishing at closing time](closing.jpg) |
| ![Waiting at the first till](queue.jpg) | ![The next customer at the register](advance.jpg) |
| ![Express lane](express.jpg) | ![Closing jobs](jobs.jpg) |
| ![Profitable day with four sales](receipt.jpg) | ![Loss on a day without sales](loss.jpg) |

## Reproducing the checks

Use Node 24. Run `npm ci`, `npm test`, `npx tsc --noEmit` and `npm run build`. Set `CHROMIUM_PATH` to a Chromium executable with WebGL support. Run the browser files one at a time from the repository root. The capture scripts overwrite the corresponding test images.

- `node tests/browser/v09.mjs` checks startup, daily claims, menus, V0.8 migration, shelf gestures, pricing, direct cleaning and closing jobs.
- `node tests/browser/lanes.mjs` starts with four pre-scanned tickets at two counters. It verifies queue order, unique settlement, the final receipt and the day change.
- `node tests/browser/timing.mjs` checks the delivery tone and accelerates elapsed time in the browser at 960×540, 873×393 and 1280×720. This tests transitions, not a full day's customer load.
- `node tests/browser/shift.mjs` runs a separate real-time shift at 873×393 with an empty display so visitors can finish without an unattended till.
- `node tests/browser/day.mjs` buys the first fixture, orders, stocks, scans and pays, then exercises saving, reload and cashier takeover. The remaining browser scripts cover older saves, startup recovery, staff, pet care, online orders, drawer stability, controls and store customization.

## Save and accounting notes

V0.9 writes its own local game and settings keys. The game retains schema revision 8, including furniture IDs, price snapshots and in-flight transactions. The first V0.9 save creates a copy and leaves older keys intact. Historical totals and reviews come from retained reports. The new cash transaction list records changes from the point of migration. Older transaction timestamps cannot be inferred. A sale recognizes the cost of units actually sold. Paying the supplier affects cash immediately, without a second charge against profit.

## Verification and limitations

- Passed 48 of 48 Node tests, TypeScript checking and the production build. Vite warns about chunk size. The main JavaScript chunk is 1,061 kB minified and 280 kB gzipped.
- All 15 Chromium browser scripts passed during development. Landscape touch checks covered 873×393, 960×540 and 1280×720. Captures include seeded states for repeatable queue, financial and inventory checks.
- A real-time 873×393 shift reached 21:00 after 389.77 seconds with 48 visits, two dirt patches and ₱23.40 electricity. That shift used an empty display. Separate checkout tests covered sales, change and four tickets across regular and Express counters.
- At 960×540 software-rendered Chromium delivered 10.0 animation callbacks per second in the populated shop when run alone and 4.42 with a concurrent browser workload. The preparation sample measured 13.54. These are short callback samples, not device frame rates. One hold interval measured 187.5 ms against a scheduled 125 ms. Verify sustained touch responsiveness and sound levels on physical Android before release.
- Older saves retain available reports. The transaction log cannot reconstruct unrecorded activity before migration. No physical device was tested.
