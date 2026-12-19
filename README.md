# Oh! Pets: Cozy Pet Shop · v0.9.2 loading stability hotfix

A single-player landscape management sim built with Babylon.js, TypeScript and Vite. Models, signs, packaging, sounds and music are procedural. Fredoka and Nunito are bundled via Fontsource. No payment or banking service is involved.

[V0.9 playtest and screenshots](docs/v09/README.md) · [V0.8 checklist and gameplay captures](docs/v08/README.md) · [Review V0.7 gameplay screenshots](docs/v07/README.md) · [View the V0.5 and V0.6 gameplay comparisons](docs/README.md)

## Opening the shop

The HTML splash uses the locally bundled official icon. The menu, saved-shop check and settings work without WebGL. On touch devices the default is Low unless a preference has been saved. Choose a preset in **Settings** before entering a shop.

After **Create shop** or **Continue Game**, the loading screen shows the current operation, elapsed time and counts for meshes, materials and textures. Progress counts completed initialization stages. The percentage may stay steady as the game loads individual fixtures and rows. Progress reaches 100% after the first scene renders and the graphics readiness check completes.

If a phone stalls, reload and select **Safe Mode · On** in the main menu before choosing **Continue Game**. This session uses a smaller drawing buffer, simpler shelves, products and shop scenery. The regular graphics preference and inventory remain intact. **Retry** returns to the menu after a startup failure. Enable Safe Mode again after a reload. WebGL support is required in both modes. Include the stage name and diagnostics when reporting a loading failure.

Music and sound start after a gesture. **Reduced Effects** disables the splash animations.

Open **Settings** with the pause button. Auto adjusts the rendering resolution to the device. Tune camera sensitivity, notification sounds and volume here. Choose Low for lighter models, smaller textures, fewer street details and reduced rendering resolution. High uses more detailed curved surfaces, a larger floor texture and additional material highlights. Resolution changes immediately. Reload for geometry and texture changes. Battery saver limits rendering frequency and resolution.

## First morning

1. Start with ₱2,000, a free movable regular counter and the Dog Food license. Choose **Start Day** on the storefront. You manage the shop directly. Drag the room to pan, pinch to zoom, or use the crosshair to recenter.
2. Choose **Edit**, pick **Puppy pantry** for ₱150 and confirm the green preview. You can also tap a floor tile or drag the preview and rotate it. Red means occupied, blocked access or an invalid queue. Keep two clear tiles on the customer side of the till. Queue spaces must be separate. The free till cannot be sold.
3. Tap a placed fixture in Edit to move it for free or sell for 75%. Moving preserves stock. Selling sends it back to cartons. **Done** returns to management. Move shelves and decorate throughout business hours. Keep tills, workstations, pet supplies and sales of furniture for morning prep. A red preview may mean someone is using the aisle.
4. In **Wholesaler**, tap + on Pup Crunch, then **Order**. The first six-unit Pup Crunch box costs ₱540, leaving ₱1,310. Selling all six at the starting Auto price of ₱176 brings in ₱1,056. Use **Price** to change selling prices in pesos. Customers may skip expensive items. Wholesale is the only product purchase charge.
5. Wait for the delivery worker to deposit your first box. Tap it on the left or open **Boxes**. Press and hold one shelf row. Release to stop. Hold another row when the first is full. Tap a shelf in the shop to open its close-up. Swipe sideways between shelves or vertically to highlight a different row. Choose a compatible carton from the bottom tray. Tap a row once or hold to stock repeatedly. Use **Take Back** to return goods to inventory. Tap a stocked row’s price tag to preview and confirm a price, or tap the background outside the shelves to leave. Storage racks are for reserves. Customers only buy from display shelves.
6. Preparation has no time limit. Tap **Open shop** to start at 08:00. The clock displays a ten-minute step every five seconds of active play. A normal day lasts six minutes and thirty seconds. Choose **Till** and wait for a shopper. Tap individual packages on the belt. As each is scanned another can move up. Quick scans build an optional combo. Only the best tier pays, once the sale completes.
7. Confirm exact or simulated digital payment, or open the cash drawer. Tap the 3D compartments to count out change. The five banknotes are in the rear row and the eight coins are in front. **Keypad** toggles an accessible alternative. Both inputs go to the same change tray. Use **Undo**, **Reset** and **Give change**. Mistakes are correctable. The till stays open between customers. Use **Exit Till** to return.
8. At 21:00 the sign changes automatically. To close earlier tap **Close shop**. In either case, finish any shoppers still inside, then return to management for the report. Unsold inventory carries forward. The daily ₱25 operating charge, training, prepaid wages and cost of sold units affect profit. Ground lighting costs ₱1.20 per simulated hour and B1 costs ₱0.60. Wages are prepaid. Electricity and the daily charge settle once. Furniture, licenses and expansions count as cash spending outside operating profit. Inventory becomes an expense when sold or used for dog care. The closing jobs strip is optional. Check shelves, clean or switch lights off. After the shop empties, choose **Receipt** or let it appear. The report separates operating profit from cash spending. **Notebook → Financial History** includes a cash reconciliation and itemized movements recorded since the update. **End the Day** advances to the next storefront.

## Around the shop

- Swipe straight across footprints, spills or litter to mop several patches in one gesture. Tap a patch for the optional close-up instead. New patches appear at intervals of two to four active minutes, with up to three in the starter shop. **Done** keeps partial coverage. Janitors work on other spots during manual cleaning. Disable new dirt in Settings.
- Open the small left menu for Missions, Mail, rewards, Plan, lighting and pet care. Its count combines unread letters with claimable rewards. Choose **Adopt** or open Mina’s letter. Name the dog, then tap the dog or **Care** to feed, water, play or pet by swiping. Feeding takes one dry dog food unit from a delivered box. Keep some off the shelf. A content pup shortens the minimum visit interval by 10%. The dog can wear a mint collar. Place a cushion and dishes in Edit after adoption.
- In **Missions**, claim daily awards and lifetime goals. Completed awards carry over. **Mail** shares the storefront login track and offers gifts after 7, 14, 30 and 60 completed days. Optional lighting jobs earn 3 XP once per phase.
- During morning preparation use **Edit → Expand Shop**. The preview highlights two extra columns to the right. The four upgrades require levels 5, 10, 15 and 20. Confirm each purchase separately. Use Plan or drag to see the new space.
- Buy an optional **Express Lane** for ₱1,000 from level 5. Shoppers choose a short queue, favor staffed counters and use Express to break ties. Staff process Express tickets at 1.7 times normal speed. Tap any register, or use the lane selector in Till. Manual payments always require the usual steps.

## Planning, lighting and supplies

Open **Plan** while managing or editing. Tiles follow the actual sales floor. Tap one to center it or choose a B1 rack to change floors. Shelf counts are units on display over capacity. Coral means almost empty, gold means low, and mint means stocked. Edit keeps the current view. The reticle recenters it.

Tap the gold switch beside the doors or use **Light**. Ground and B1 remember separate settings. Daylight fades toward evening, and B1 relies on electric lighting.

In **Wholesaler**, use both dropdowns to narrow the cards. The stock filter selects matching cards when applied, and their counts continue updating while you shop. **Fill Cart** suggests boxes across the catalog, taking reserves and incoming deliveries into account. It leaves larger manual quantities intact. Review the total before ordering. B1 capacity counts rack spaces, with extra cartons available in Inventory.

**Licenses** shows actual shopping requests from stored days and current visits. Only Dog Food is included in a new game. Cat food becomes purchasable at level 2 and treats at level 3. License cards list the compatible display to buy separately. Other collections need a one-time purchase at the listed level. Buying rights does not order goods. Like furniture, licenses and clothes are purchases outside daily operating profit.

The storefront offers seven optional rewards, one per local calendar date. Skipped days keep your place. The track ends after the seventh claim.

## Staff and progression

The first level takes 100 XP, followed by 150, 225 and 325 XP. See the meter in the header for your next target. At level 5 open **Staff**, compare applicants by profession and confirm a fee plus the first shift. Subsequent shifts are prepaid when starting each day. Fees count as operating expenses. Employees keep their profession, earn skill progress up to level 5 and can train for ₱200. Speed and focus affect work pace. Cashier charm helps shop rating.

- **Cashier** walks to the register, scans each item and handles payment. Cashiers staff counters in roster order. **Next counter** rotates a cashier to another station, swapping assignments if needed. Entering **Till** gives you control until you exit. Automatic service earns no manual combo bonus.
- **Stocker** carries staged cartons to displays. **Janitor** sweeps when the floor needs cleaning. Use **Change area** for all aisles, west or east. Manual shelf work pauses shoppers and staff.
- At level 6 a **Stockroom Clerk** moves reserve cartons up when staging has space. **Change floor** assigns them to fill ground-floor storage racks instead.
- At levels 7 and 8 a **Security Guard** patrols and helps rating during staffed checkout, and a **Manager** checks displays and improves team pace. These are simple support roles.
- From level 9 a **Groomer** with a grooming station can handle up to three appointments per day at ₱200 each. Existing groomers retain their jobs.
- **Wardrobe** previews a full set or individual colors for cap, shirt, trousers, shoes and apron. Basic green is free. Purchased colors are shared by the team. Choose **Off** to restore the underlying clothes.

A regular’s visits improve the chance of a tip. Buy enough compatible stock before raising prices. Shoppers can refuse overpriced items, and wages and daily expenses continue to affect your balance. When out of stock with no incoming boxes and less than ₱690 during prep, use the optional Wholesaler advance. It brings cash to ₱690 at zero interest. Closing cash above ₱690 automatically pays down the balance. Only one advance can be outstanding.

## Customer feedback

People still visit when displays are empty. Each visitor brings a list with a budget, preferences and possible substitutes. The shop clock keeps running during checkout, stocking, cleaning, live editing and visits to B1. Blocking panels including Settings and the Wholesaler pause the simulation. Switching to another tab also pauses play. **Reduced Effects** disables interface transitions and reward sparkles. Cozy shows the change due. Realistic and Challenge hide it.

Tap the star rating for neighborhood feedback and goals. Tap your level for XP, staff requirements and upcoming unlocks. Check **Notebook → Customer Reviews** and **Product Demand** for individual feedback, substitutions, missed sales and recommendations. Product Album groups recorded sales at 10, 50 and 100 units for Bronze, Silver and Gold. **View supply** jumps to the relevant Wholesaler card. Only **Order** charges you. Estimated lost sales use suggested prices for unfilled, unavailable items. They are excluded from the ledger. Open **Notebook → Financial History → Archived reports** to review previous days.

## Deliveries and stockroom

Orders count down for 15 seconds of active play in parallel. The Wholesaler shows incoming units in boxes and a one-time arrival bell follows your notification sound setting. The delivery worker handles one carton per trip, in order. Stock becomes usable only at deposit. Two cartons fit on the ground floor. The worker takes overflow to B1 through the lift. Switching floors keeps each camera position and zoom.

Use the floor button on the right to reach B1. Tap a carton to inspect it or move it to the front of storage. **Inventory** lists all delivered cartons and lets you sort, transfer for free or stock from either floor. Free a ground spot before sending more up. B1 starts with two six-box racks and space for a third for ₱800. To limit rendering cost, up to 18 reserve cartons appear in 3D. Additional cartons remain accessible in Inventory.

## Level 10 phone orders

Buy a **Packing bench** in Edit before accepting calls. Check **Notebook** to accept or decline. In collecting mode tap the requested shelf rows individually. Tap the checklist button to switch between collection and ordinary stocking. When all units are collected, tap the bench, tap each item into the carton and seal it. The courier enters, picks up the parcel and leaves before revenue, tip and XP are credited. Cancel an unsealed order in Notebook to return reserved units to inventory. There is no countdown to fulfill a call.

## Saves

V0.9 saves to `ohpets.v9` and writes preferences to `ohpets.options9`. It preserves the V0.8 schema revision and initializes missing fields for dirt timing and delivery alerts. It reads V0.8 first and falls back to older versions. V0.8 keeps manual prices and Auto choices. Earlier saves retain their prices as manual prices. Migration preserves the level and converts the progress within that level proportionally. The old keys are retained. After creating a V0.9 copy, later alpha progress is independent. Migrated shops retain money, stock, existing displays, staff and licensed items. An older day already in progress has incomplete cash-flow history, which the receipt flags. Use **Settings → Export** to keep a private JSON copy. Import and reset require confirmation and keep one previous local backup at `ohpets.v9.backup`. If v5 is absent, Continue checks `ohpets.v4`, then `ohpets.v3`, then `ohpets.v1`. These original keys are left intact. V4 employees retain names, jobs, skill and wages, including employees hired below level 5. Previously level-unlocked collections are granted for free. New saves include staff stats and outfits, lights, licenses and calendar claims. V3 fixtures, money, XP, employees, stock, daily ledger, checkout tickets and paid order progress carry forward. Existing accepted phone orders stay reserved until level 10. Old versions only stored aggregate order income, so earlier individual reviews and order records cannot be reconstructed.

V4 saves include floor cameras, in-transit deliveries, shopping lists, reserved baskets, feedback history, collected and packed items and courier progress. Customers can resume from the entrance or queue instead of the exact walking position. Use **Replace save** only to start over. Clearing site storage deletes saves.

## Development and publishing

Use Node.js 24 and npm. Run `npm ci` and `npm run dev`. For a phone on a trusted LAN use `npm run dev -- --host 0.0.0.0`. Open the printed URL with the project path `/oh-pets-cozy-pet-shop/`.

- `npm test` runs the simulation tests.
- `npm run build` runs TypeScript and builds `dist/`.
- After building, install Chromium with `npx playwright install chromium` or set `CHROMIUM_PATH` to a local executable. Run `npm run smoke` for the landscape Chromium test. It starts its own preview on port 4186. Run `npm run smoke:update` for the v0.4 regression suite on port 4189. Run `node tests/browser/feedback.mjs` for the recommendation and history test on port 4195. Run `node tests/browser/team.mjs` for v0.5 management and checkout on port 4196. Screenshots go to `test-results/`.
- `node tests/browser/startup.mjs` tests interrupted loading, retry and V0.4 migration. `node tests/browser/visual.mjs` writes real gameplay captures to `test-results/visual`, samples animation frame intervals and completes cash payment using touch input. Run these against the production build, one at a time for performance comparisons.
- `node tests/browser/operations.mjs` exercises V0.7 with landscape touch and captures real scenes in `test-results/operations`. `node tests/browser/save.mjs` checks migration, settings, export/import, reset cancellation and cleaning staff.
- `npm run preview` serves the current build for manual review. Restart it after rebuilding.

**Keep the separate V0.6 alpha unchanged. The owner reviews and merges V0.9 manually.** The existing Publish Oh Pets workflow tests, builds and deploys on pushes to main or manual dispatch. The project base is in `vite.config.ts`.

## Code map

- `demand.ts` and `feedback.ts` track shopping lists and generate reports. `depot.ts` handles basement visuals. `orders.ts` and `packing.ts` handle reservations, packing and pickup.

- `game.ts` contains the append-only product and fixture catalogs, grid routing, centavo ledger, inventory and save migration. Keep catalog indices stable when adding collections.
- `start.ts` loads the game behind the animated HTML splash. `drawer.ts` builds the moving cash drawer and currency, and `icons.ts` contains the toolbar artwork.
- `art.ts`, `street.ts`, `shop.ts` and `till.ts` build the original 3D scenes.
- `team.ts` manages applicants, employee progression, licenses, login rewards and the v4 upgrade.
- `life.ts` and `office.ts` manage customer movement, staff, missions and orders.
- `camera.ts`, `sound.ts` and `main.ts` handle gestures, audio, UI, save lifecycle and scene transitions.

The shop has two floors. A single till supports three concurrent shoppers when its third queue tile is clear. Other layouts allow up to two shoppers per lane, limited by the six customer models. Seasonal decor is optional.

## V0.8 playtest

- **Wholesaler → Price** changes an unlocked product in steps of 10% of market. Auto follows the daily market at +10%. Items already in baskets retain their quoted prices.
- Tap a shelf to restock. Enter Edit to upgrade it. The four upgrades cost ₱250, ₱500, ₱1,000 and ₱2,000. Larger starter models keep their original capacity. Store an empty display for free and retrieve it from Edit. Undo reverses the latest move, purchase, storage or retrieval in the current edit session. An occupied or upgraded shelf cannot be refunded.
- **Edit → Decor** includes seasonal ornaments, floor and wall finishes, and three storefront sets with individually selectable parts. Preview a finish for free and use Buy & apply to keep it. Buy a whole storefront for ₱500 or one part for ₱100. Follow theme restores matching parts. Each duplicate contributes half the previous appeal, up to a total bonus of 30%. The companion bonus applies independently.
- **Settings** controls brightness, master, music and effects levels. A tap activates audio on mobile.
- With a production build and Chromium installed, run `node tests/browser/alpha.mjs` for the landscape checkout and customization walkthrough.
- Low and Medium can lower the 3D canvas resolution during sustained slow rendering. The HTML controls stay at native resolution. High opts out of this adjustment.
- Run `node tests/browser/mixer.mjs` to check audio gains, gesture resume, V0.7 migration, saved preferences and live editing in landscape Chromium.
- Run `node tests/browser/edit.mjs` for the touch-driven purchase, storage, undo and upgrade checks.
