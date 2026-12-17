# Oh! Pets: Cozy Pet Shop · v0.3

A single-player landscape management sim built with Babylon.js, TypeScript and Vite. Models, signs, packaging, sounds and music are procedural. Fredoka and Nunito are bundled via Fontsource. No payment or banking service is involved.

## First morning

1. Start a new shop with ₱15,000. Choose **Start Day** on the storefront. You manage the shop directly. Drag the room to pan, pinch to zoom, or use the crosshair to recenter.
2. Choose **Edit**, pick the Oak shelf, and confirm the green preview. Pick a Basic till and confirm. These two suggested locations work together. You can also tap a floor tile or drag the preview and rotate it. Red means occupied, blocked access or an invalid queue. Keep two clear tiles on the customer side of the till. There is one checkout per shop.
3. Tap a placed fixture in Edit to move it for free or sell for 75%. Moving preserves stock. Selling sends it back to cartons. **Done** returns to management. Layout changes are available during morning prep.
4. In **Wholesaler**, tap + on Pup Crunch, then **Order**. Each box contains six items. Use **Price** to change selling prices in pesos. Customers may skip expensive items. Wholesale is the only product purchase charge.
5. Tap a delivery on the left or open **Boxes**. Press and hold one shelf row. Release to stop. Hold another row when the first is full. The top arrows change boxes and the bottom controls select shelves and rows. Tap **Stocking** to reverse the direction and return goods to boxes for free. Storage racks are for reserves. Customers only buy from display shelves.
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

**Notebook** holds inventory, cleaning, regulars, milestones, daily tasks and optional phone orders from level 2. Accept a call, pack each unit and hand off the package to collect the payout. The courier handoff uses a menu. Visit Settings to cycle difficulty, combo window in seconds, music, effects, render quality and battery saving. Cozy reveals change due. Realistic and Challenge hide it.

## Saves

One browser-local shop per origin. Important actions save immediately to `ohpets.v3`. Options use `ohpets.options`. On first load without a v3 shop, the previous `ohpets.v1` save is imported with its balance, XP, day, sales, shelf counts and paid carried box. Original fixtures are mapped to grid equivalents. Unpaid old deliveries do not become free inventory. The original key is left intact. In-progress v3 checkout baskets persist. Walking positions and shoppers who have yet to pick products reset on reload. Choosing **Replace save** explicitly starts over. Clearing site data deletes browser saves.

## Development and publishing

Use Node.js 24 and npm. Run `npm ci` and `npm run dev`. For a phone on a trusted LAN use `npm run dev -- --host 0.0.0.0`. Open the printed URL with the project path `/oh-pets-cozy-pet-shop/`.

- `npm test` runs the simulation tests.
- `npm run build` runs TypeScript and builds `dist/`.
- After building, install Chromium with `npx playwright install chromium` or set `CHROMIUM_PATH` to a local executable. Run `npm run smoke` for the landscape Chromium test. It starts its own preview on port 4186. Screenshots go to `test-results/`.
- `npm run preview` serves the current build for manual review. Restart it after rebuilding.

In repository Settings → Pages, choose **GitHub Actions**. The existing Publish Oh Pets workflow tests, builds and deploys on pushes to main or manual dispatch. The project base is in `vite.config.ts`.

## Code map

- `game.ts` contains the append-only product and fixture catalogs, grid routing, centavo ledger, inventory and save migration. Keep catalog indices stable when adding collections.
- `art.ts`, `street.ts`, `shop.ts` and `till.ts` build the original 3D scenes.
- `life.ts` and `office.ts` manage customer movement, staff, missions and orders.
- `camera.ts`, `sound.ts` and `main.ts` handle gestures, audio, UI, save lifecycle and scene transitions.

The current version has one floor, one store and two concurrent shoppers in the buying queue. Room expansion, adoption, seasonal content and multiple branches are future work.
