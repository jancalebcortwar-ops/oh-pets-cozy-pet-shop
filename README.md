# Oh! Pets: Cozy Pet Shop · v0.4

A single-player landscape management sim built with Babylon.js, TypeScript and Vite. Models, signs, packaging, sounds and music are procedural. Fredoka and Nunito are bundled via Fontsource. No payment or banking service is involved.

## First morning

1. Start a new shop with ₱15,000. Choose **Start Day** on the storefront. You manage the shop directly. Drag the room to pan, pinch to zoom, or use the crosshair to recenter.
2. Choose **Edit**, pick the Oak shelf, and confirm the green preview. Pick a Basic till and confirm. These two suggested locations work together. You can also tap a floor tile or drag the preview and rotate it. Red means occupied, blocked access or an invalid queue. Keep two clear tiles on the customer side of the till. There is one checkout per shop.
3. Tap a placed fixture in Edit to move it for free or sell for 75%. Moving preserves stock. Selling sends it back to cartons. **Done** returns to management. Layout changes are available during morning prep.
4. In **Wholesaler**, tap + on Pup Crunch, then **Order**. Each box contains six items. Use **Price** to change selling prices in pesos. Customers may skip expensive items. Wholesale is the only product purchase charge.
5. Wait for the delivery worker to deposit your first box. Tap it on the left or open **Boxes**. Press and hold one shelf row. Release to stop. Hold another row when the first is full. The top arrows change boxes and the bottom controls select shelves and rows. Tap **Stocking** to reverse the direction and return goods to boxes for free. Storage racks are for reserves. Customers only buy from display shelves.
6. Tap **Open shop**. Choose **Till** and wait for a shopper. Tap individual packages on the belt. As each is scanned another can move up. Quick scans build an optional combo. Only the best tier pays, once the sale completes.
7. Confirm exact or simulated digital payment, or open the cash drawer. Tap coins and notes to count out change. Use **Undo**, **Reset** and **Give change**. Mistakes are correctable. The till stays open between customers. Use **Exit Till** to return.
8. Tap **Close shop**, finish any shoppers still inside, then return to management for the report. Unsold inventory carries forward. The daily ₱25 operating charge, training, prepaid wages and cost of sold units affect profit. Buying furniture is a capital expense outside operating profit.

## Staff and progression

Each 100 XP raises your level. The catalog shows unlock requirements. Use **Staff** to hire, cycle assignments, train, rename or dismiss workers. The first shift is paid on hiring and subsequent shifts at the start of each day. Manual till sessions take control from the cashier. During shelf work the business clock, shoppers and workers pause so your stock counts stay stable.

- **Cashier** processes queued purchases outside manual Till mode.
- **Restocker** moves available cartons to displays. **Stockroom** moves them to storage racks. Use reverse stocking to bring reserves back out.
- **Cleaner** sweeps the floor. You can also clean it yourself in Notebook.
- At level 4, a **Groomer** with a grooming station can handle up to three basic appointments per day. Each pays ₱200.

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

One local shop per browser origin. Important transactions save to `ohpets.v4`. Settings use `ohpets.options`. If v4 is absent, Continue reads `ohpets.v3` first and falls back to `ohpets.v1`. Neither old key is deleted. V3 fixtures, money, XP, employees, stock, daily ledger, checkout tickets and paid order progress carry forward. Existing accepted phone orders stay reserved until level 10. Old versions only stored aggregate order income, so earlier individual reviews and order records cannot be reconstructed.

V4 saves include floor cameras, in-transit deliveries, shopping lists, reserved baskets, feedback history, collected and packed items and courier progress. Customers can resume from the entrance or queue instead of the exact walking position. Use **Replace save** only to start over. Clearing site storage deletes saves.

## Development and publishing

Use Node.js 24 and npm. Run `npm ci` and `npm run dev`. For a phone on a trusted LAN use `npm run dev -- --host 0.0.0.0`. Open the printed URL with the project path `/oh-pets-cozy-pet-shop/`.

- `npm test` runs the simulation tests.
- `npm run build` runs TypeScript and builds `dist/`.
- After building, install Chromium with `npx playwright install chromium` or set `CHROMIUM_PATH` to a local executable. Run `npm run smoke` for the landscape Chromium test. It starts its own preview on port 4186. Run `npm run smoke:update` for the v0.4 regression suite on port 4189. Run `node tests/browser/feedback.mjs` for the recommendation and history test on port 4195. Screenshots go to `test-results/`.
- `npm run preview` serves the current build for manual review. Restart it after rebuilding.

In repository Settings → Pages, choose **GitHub Actions**. The existing Publish Oh Pets workflow tests, builds and deploys on pushes to main or manual dispatch. The project base is in `vite.config.ts`.

## Code map

- `demand.ts` and `feedback.ts` track shopping lists and generate reports. `depot.ts` handles basement visuals. `orders.ts` and `packing.ts` handle reservations, packing and pickup.

- `game.ts` contains the append-only product and fixture catalogs, grid routing, centavo ledger, inventory and save migration. Keep catalog indices stable when adding collections.
- `art.ts`, `street.ts`, `shop.ts` and `till.ts` build the original 3D scenes.
- `life.ts` and `office.ts` manage customer movement, staff, missions and orders.
- `camera.ts`, `sound.ts` and `main.ts` handle gestures, audio, UI, save lifecycle and scene transitions.

The current version has two floors, one store and two concurrent shoppers in the buying queue. Room expansion, adoption, seasonal content and multiple branches are future work.
