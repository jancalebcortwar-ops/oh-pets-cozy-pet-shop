# Oh! Pets V0.9.2 loading stability

## What happened at 50%

In merged V0.9.1 (`d6456d7`), the line immediately after “Loading furniture · 50%” called `shop()`. It created the floor, drew the parquet texture and built the walls, trim and doors. Then `packing()`, `depot()`, `storeView()` and `studio()` ran in the same task. The next opportunity to paint came after all five calls. Actual saved shelves and products were restored later, when entering the shop.

A temporary instrumented V0.9.1 production build in software Chromium at 873 × 393 and 6× CPU throttling recorded the following single New Game trace. Times include instrumentation and are approximate.

| Operation | Time | Scene meshes after operation |
| --- | ---: | ---: |
| Street, before 50% | 2,508 ms | 91 |
| Floor and parquet | 232 ms | 93 |
| Room details before merging | 457 ms | 394 |
| Room merge | 91 ms | 128 |
| Packing | 268 ms | 227 |
| Depot | 381 ms | 290 |
| Display and finish setup | 4 ms | 290 |

That is about 1.43 seconds of uninterrupted work at the reported label. The trace also showed WebGL readback stall warnings. It did not reproduce an infinite loop, out-of-memory termination or spontaneous context loss. The affected Android phone may have different driver or memory constraints. Context loss in the recovery test was deliberately triggered.

## Changes

- Yield to the browser while building street blocks, room details, floor, workstations, expansions, displays, product rows and customer rigs. Merge static geometry in groups of up to 48. Skip off-canvas floor work and fine grain on Low.
- Reuse shared materials and per-row mesh geometry. Render compatible repeated parts with Babylon thin instances. Keep ordinary instances for other transforms and close-up interactions. Limit visible units to physical slots without changing saved quantities.
- Build delivery and courier workers on demand. Reuse restored fixtures by persistent ID. Keep the saved shop inactive until loading succeeds.
- Show completed milestones, operation, elapsed time, mesh, material and texture counts. The browser console includes per-batch diagnostics. Retry reloads the menu after an exception, context loss or a 60-second stall between checkpoints.
- Safe Mode is a session choice. It caps rendering width at 512 pixels and reduces shadows, ornamental geometry, product details and furniture complexity. The original graphics preference and all purchased items remain saved.

## Reproduction

Use Node 24, the locked dependencies and Chromium. Set CHROMIUM_PATH where necessary. Run `npm test`, `npx tsc --noEmit`, `npm run build` and the scripts under `tests/browser`. The furniture test exercises 6× throttling and recovery. Run `node tests/tools/profile-loading.mjs /path/to/v091` separately with an extracted copy of d6456d7 and its dependencies. Both builds receive the same test-only scene counter. Production does not expose that hook.


## Matched loading comparison

Local production builds, fresh Chromium launches, software WebGL, 873 × 393 touch emulation and 6× CPU throttling. Both used default Low with the same saved objects. One run per scenario per version. Time starts at the Create shop or Continue click and ends when the splash is removed. Counts are live Babylon scene meshes then, including disabled nodes that are meshes. Heap is used JS heap after an explicit garbage collection shortly after loading. It excludes GPU allocations and is not peak device memory.

| Scenario | Time, seconds | Meshes | JS heap, MB | Longest observed main-thread task, ms |
| --- | ---: | ---: | ---: | ---: |
| New Game | 7.054 → 5.410 | 327 → 236 | 19.14 → 17.55 | 2452 → 579 |
| Continue, starter shop | 5.237 → 5.071 | 327 → 236 | 19.07 → 17.49 | 1918 → 440 |
| Continue, five full shelves | 6.405 → 6.478 | 1210 → 440 | 30.54 → 23.10 | 1996 → 574 |
| Continue, expanded | 8.749 → 6.051 | 1402 → 632 | 35.52 → 28.58 | 3355 → 481 |

The stocked scenario has 200 units across 15 rows. The expanded scenario adds two expansions, a fern and rug, packing bench, Express Lane and four waiting shoppers. Splitting the work made the occupied shop more responsive during startup. The five-shelf sample took 73 ms longer end to end. This is a single sample, and runtime variation can exceed that difference. Some tasks still took over 400 ms. WebGL initialization and driver work can still block input, and a watchdog cannot interrupt a synchronous browser hang.

## Verification and captures

48/48 simulation tests passed. TypeScript and the production build passed with a deferred runtime chunk size warning. All 17 browser scripts passed across the hotfix work. The final build passed cold launch and all six furniture test scenarios. Earlier gameplay checks covered the real-time shift (390.014 s to 21:00), 49 visits, payments, staff, inventory, deliveries, packing, settings, migrations, editing and both checkout lanes.

In the recovery run the test requested WebGL context loss during floor generation. It verified the full parsed save was unchanged before pressing Retry. Loading the same saved shop with Safe Mode enabled retained its fixtures, inventory, cash, licenses and level progress, and used 302 scene meshes. New Game with Safe Mode reached gameplay with 161 meshes and ₱2,000. The expanded test also checked all four customer identities and the 15 product rows. Progress observations increased from 0 to 100%. Physical Android testing, native memory and sustained device performance remain unverified. WebGL must be available on retry.

All images below are actual Chromium captures at 873 × 393 with touch emulation. Busy shops use reproducible test saves.

| Startup | Recovery |
| --- | --- |
| ![Main menu](menu.jpg) | ![Retry after simulated context loss](retry.jpg) |
| ![Live diagnostics](loading.jpg) | ![Recovered stocked shop in Safe Mode](recovery.jpg) |
| ![New Game](new.jpg) | ![New Game with Safe Mode](safe-new.jpg) |
| ![Five fully stocked shelves](saved.jpg) | ![Expanded shop with two lines](expanded.jpg) |
