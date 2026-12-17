# Oh! Pets: Cozy Pet Shop

A landscape, single-player 3D shop simulation built with Babylon.js, TypeScript and Vite. All models, signage and contact shadows are generated locally. Fredoka and Nunito are bundled via Fontsource.

## Local development

Use Node.js 24 and npm. Run `npm ci`, then `npm run dev`. Open the address printed by Vite in a WebGL-enabled browser. For testing on a phone on a trusted local network, use `npm run dev -- --host 0.0.0.0` and the printed network address.

- `npm test` runs the inventory, economy and day progression tests.
- `npm run build` checks TypeScript and emits a static site in `dist/`.
- `npx vite preview` serves that build locally.
- Optional touch smoke test: run `npx playwright install chromium` or set `CHROMIUM_PATH` to a local Chromium executable. With the preview running on port 4173, run `npm run smoke` in a second terminal. Screenshots go to `test-results/`.

## Play

1. Choose New Game, name your store and start with ₱15,000. Tap the floor to walk. Tapping an object also walks the shopkeeper to it.
2. Tap a delivery on the left. Pay for six bags and tap the matching shelf sign. The tape color matches the sign. You can carry one delivery at a time.
3. Open the shop. Shoppers enter, choose available food and line up at the counter. Tap the counter once the first customer arrives.
4. Tap the product to scan it, then tap PAY on the register. Every sale awards 20 XP. Each 100 XP raises your level.
5. Close the shop to review sales and profit. Profit deducts only the cost of bags sold. Unsold stock carries over. Empty shelves receive a fresh delivery the next morning.

Progress saves automatically in the browser at key `ohpets.v1`. Continue restores your finances, day, phase, inventory and carried delivery. Customers and walking positions reset on reload. Starting another shop replaces this single save. Changing origins or clearing site data affects save availability.

## GitHub Pages

Choose **Settings → Pages → Build and deployment → GitHub Actions** in the repository. Push to main or run **Publish Oh Pets** manually. The workflow tests and builds, uploads dist and deploys using GitHub's Pages actions. Vite serves the game and its assets under `/oh-pets-cozy-pet-shop/`. Publishing requires permission to deploy to the github-pages environment.

## Code

- `src/game.ts` contains serializable state, products and transactions.
- `src/art.ts` provides shared procedural shapes, materials and character rigs.
- `src/street.ts` and `src/shop.ts` construct the storefront and interior.
- `src/main.ts` handles input, screen transitions, customer movement and persistence.

The scene uses batched rigid meshes, shared materials, capped resolution, a limited shopper pool and soft contact shadows. Physical Android performance varies by device. This first loop does not include employees, grooming, expansion or seasonal content.
