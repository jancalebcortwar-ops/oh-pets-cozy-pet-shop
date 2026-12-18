# Oh! Pets: Cozy Pet Shop · v0.6

A single-player landscape management sim built with Babylon.js, TypeScript and Vite. Models, signs, packaging, sounds and music are procedural. Fredoka and Nunito are bundled via Fontsource. No payment or banking service is involved.

[View the V0.5 and V0.6 gameplay comparisons](docs/README.md)

## Opening the shop

The cat and dog appear in the initial HTML while the 3D module loads. The percentage counts eight equal initialization milestones including settings, save checks, fonts, scene construction, characters and rendering readiness. It measures completed stages, not bytes or time remaining. **Retry** reloads the page if the game module fails or startup stalls. Music and sound start after a gesture. **Reduced Effects** disables the splash animations.

In **Settings**, choose Low for lighter models, smaller textures, fewer street details and reduced rendering resolution. High uses more detailed curved surfaces, a larger floor texture and additional material highlights. Resolution changes immediately. Reload for geometry and texture changes. Battery saver limits rendering frequency and resolution.

## First morning

1. Start a new shop with ₱15,000. Choose **Start Day** on the storefront. You manage the shop directly. Drag the room to pan, pinch to zoom, or use the crosshair to recenter.
2. Choose **Edit**, pick the Oak shelf, and confirm the green preview. Pick a Basic till and confirm. These two suggested locations work together. You can also tap a floor tile or drag the preview and rotate it. Red means occupied, blocked access or an invalid queue. Keep two clear tiles on the customer side of the till. There is one checkout per shop.
3. Tap a placed fixture in Edit to move it for free or sell for 75%. Moving preserves stock. Selling sends it back to cartons. **Done** returns to management. Layout changes are available during morning prep.
4. In **Wholesaler**, tap + on Pup Crunch, then **Order**. Each box contains six items. Use **Price** to change selling prices in pesos. Customers may skip expensive items. Wholesale is the only product purchase charge.
5. Wait for the delivery worker to deposit your first box. Tap it on the left or open **Boxes**. Press and hold one shelf row. Release to stop. Hold another row when the first is full. The top arrows change boxes and the bottom controls select shelves and rows. Tap **Stocking** to reverse the direction and return goods to boxes for free. Storage racks are for reserves. Customers only buy from display shelves.
6. Tap **Open shop**. Choose **Till** and wait for a shopper. Tap individual packages on the belt. As each is scanned another can move up. Quick scans build an optional combo. Only the best tier pays, once the sale completes.
7. Confirm exact or simulated digital payment, or open the cash drawer. Tap the 3D compartments to count out change. The five banknotes are in the rear row and the eight coins are in front. **Keypad** toggles an accessible alternative. Both inputs go to the same change tray. Use **Undo**, **Reset** and **Give change**. Mistakes are correctable. The till stays open between customers. Use **Exit Till** to return.
8. Tap **Close shop**, finish any shoppers still inside, then return to management for the report. Unsold inventory carries forward. The daily ₱25 operating charge, training, prepaid wages and cost of sold units affect profit. Buying furniture is a capital expense outside operating profit.

## Planning, lighting and supplies

Open **Plan** while managing or editing. Tiles follow the actual sales floor. Tap one to center it or choose a B1 rack to change floors. Shelf counts are units on display over capacity. Coral means almost empty, gold means low, and mint means stocked. Edit keeps the current view. The reticle recenters it.

Tap the gold switch beside the doors or use **Light**. Ground and B1 remember separate settings. Daylight fades toward evening, and B1 relies on electric lighting.

In **Wholesaler**, use both dropdowns to narrow the cards. The stock filter selects matching cards when applied, and their counts continue updating while you shop. **Fill Cart** suggests boxes across the catalog, taking reserves and incoming deliveries into account. It leaves larger manual quantities intact. Review the total before ordering. B1 capacity counts rack spaces, with extra cartons available in Inventory.

**Licenses** shows actual shopping requests from stored days and current visits. The starter dog, cat and treat lines are free. Other collections need a one-time purchase at the listed level. Buying rights does not order goods. Like furniture, licenses and clothes are purchases outside daily operating profit.

The storefront offers seven optional rewards, one per local calendar date. Skipped days keep your place. The track ends after the seventh claim.

## Staff and progression

Every 100 XP earns a shop level. At level 5 open **Staff**, compare applicants by profession and confirm a fee plus the first shift. Subsequent shifts are prepaid when starting each day. Fees count as operating expenses. Employees keep their profession, earn skill progress up to level 5 and can train for ₱200. Speed and focus affect work pace. Cashier charm helps shop rating.

- **Cashier** walks to the register, scans each item and handles payment. There is one till. Use **Assign Till** to put a backup on duty. Entering **Till** gives you control until you exit. Automatic service earns no manual combo bonus.
- **Stocker** carries staged cartons to displays. **Janitor** sweeps when the floor needs cleaning. Use **Change area** for all aisles, west or east. Manual shelf work pauses shoppers and staff.
- At level 6 a **Stockroom Clerk** moves reserve cartons up when staging has space. **Change floor** assigns them to fill ground-floor storage racks instead.
- At levels 7 and 8 a **Security Guard** patrols and helps rating during staffed checkout, and a **Manager** checks displays and improves team pace. These are simple support roles.
- From level 9 a **Groomer** with a grooming station can handle up to three appointments per day at ₱200 each. Existing groomers retain their jobs.
- **Wardrobe** previews a full set or individual colors for cap, shirt, trousers, shoes and apron. Basic green is free. Purchased colors are shared by the team. Choose **Off** to restore the underlying clothes.

A regular’s visits improve the chance of a tip. Buy enough compatible stock before raising prices. Shoppers can refuse overpriced items, and wages and daily expenses continue to affect your balance. No loans or bankruptcy recovery are implemented.

## Customer feedback

People still visit when displays are empty. Each visitor brings a list with a budget, preferences and possible substitutes. The shop clock keeps running while you browse the Wholesaler, use the drawer or visit B1. Use Settings to pause. **Reduced Effects** disables interface transitions and reward sparkles. Cozy shows the change due. Realistic and Challenge hide it.

At closing, scroll through the report for individual feedback, substitutions, missed sales and optional recommendations. **View supply** jumps to the relevant Wholesaler card. Only **Order** charges you. Estimated lost sales use suggested prices for unfilled, unavailable items. They are excluded from the ledger. Open **Notebook → Feedback history** to review previous days.

## Deliveries and stockroom

Orders count down for 15 seconds of active play in parallel. The delivery worker handles one carton per trip, in order. Stock becomes usable only at deposit. Two cartons fit on the ground floor. The worker takes overflow to B1 through the lift. Switching floors keeps each camera position and zoom.

Use the floor button on the right to reach B1. Tap a carton to inspect it or move it to the front of storage. **Inventory** lists all delivered cartons and lets you sort, transfer for free or stock from either floor. Free a ground spot before sending more up. B1 starts with two six-box racks and space for a third for ₱800. To limit rendering cost, up to 18 reserve cartons appear in 3D. Additional cartons remain accessible in Inventory.

## Level 10 phone orders

Buy a **Packing bench** in Edit before accepting calls. Check **Notebook** to accept or decline. In collecting mode tap the requested shelf rows individually. Tap the checklist button to switch between collection and ordinary stocking. When all units are collected, tap the bench, tap each item into the carton and seal it. The courier enters, picks up the parcel and leaves before revenue, tip and XP are credited. Cancel an unsealed order in Notebook to return reserved units to inventory. There is no countdown to fulfill a call.

## Saves

V0.6 uses the existing V0.5 format and save key with no conversion. One local shop per browser origin. Important transactions save to `ohpets.v5`. Settings use `ohpets.options`. If v5 is absent, Continue checks `ohpets.v4`, then `ohpets.v3`, then `ohpets.v1`. These original keys are left intact. V4 employees retain names, jobs, skill and wages, including employees hired below level 5. Previously level-unlocked collections are granted for free. New saves include staff stats and outfits, lights, licenses and calendar claims. V3 fixtures, money, XP, employees, stock, daily ledger, checkout tickets and paid order progress carry forward. Existing accepted phone orders stay reserved until level 10. Old versions only stored aggregate order income, so earlier individual reviews and order records cannot be reconstructed.

V4 saves include floor cameras, in-transit deliveries, shopping lists, reserved baskets, feedback history, collected and packed items and courier progress. Customers can resume from the entrance or queue instead of the exact walking position. Use **Replace save** only to start over. Clearing site storage deletes saves.

## Development and publishing

Use Node.js 24 and npm. Run `npm ci` and `npm run dev`. For a phone on a trusted LAN use `npm run dev -- --host 0.0.0.0`. Open the printed URL with the project path `/oh-pets-cozy-pet-shop/`.

- `npm test` runs the simulation tests.
- `npm run build` runs TypeScript and builds `dist/`.
- After building, install Chromium with `npx playwright install chromium` or set `CHROMIUM_PATH` to a local executable. Run `npm run smoke` for the landscape Chromium test. It starts its own preview on port 4186. Run `npm run smoke:update` for the v0.4 regression suite on port 4189. Run `node tests/browser/feedback.mjs` for the recommendation and history test on port 4195. Run `node tests/browser/team.mjs` for v0.5 management and checkout on port 4196. Screenshots go to `test-results/`.
- `node tests/browser/startup.mjs` tests interrupted loading, retry and V0.4 migration. `node tests/browser/visual.mjs` writes real gameplay captures to `docs/v06`, samples animation frame intervals and completes cash payment using touch input. Run these against the production build, one at a time for performance comparisons.
- `npm run preview` serves the current build for manual review. Restart it after rebuilding.

In repository Settings → Pages, choose **GitHub Actions**. The existing Publish Oh Pets workflow tests, builds and deploys on pushes to main or manual dispatch. The project base is in `vite.config.ts`.

## Code map

- `demand.ts` and `feedback.ts` track shopping lists and generate reports. `depot.ts` handles basement visuals. `orders.ts` and `packing.ts` handle reservations, packing and pickup.

- `game.ts` contains the append-only product and fixture catalogs, grid routing, centavo ledger, inventory and save migration. Keep catalog indices stable when adding collections.
- `start.ts` loads the game behind the animated HTML splash. `drawer.ts` builds the moving cash drawer and currency, and `icons.ts` contains the toolbar artwork.
- `art.ts`, `street.ts`, `shop.ts` and `till.ts` build the original 3D scenes.
- `team.ts` manages applicants, employee progression, licenses, login rewards and the v4 upgrade.
- `life.ts` and `office.ts` manage customer movement, staff, missions and orders.
- `camera.ts`, `sound.ts` and `main.ts` handle gestures, audio, UI, save lifecycle and scene transitions.

The current version has two floors, one store and two concurrent shoppers in the buying queue. Room expansion, adoption, seasonal content and multiple branches are future work.
