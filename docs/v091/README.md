# V0.9.1 mobile startup investigation

## What blocked startup

Both `c79ffdf` (V0.8) and `748b833` (merged V0.9) had an inline loading screen, but the first module immediately imported the game. The static imports evaluated `art.ts`, which created an antialiased engine and WebGL scene. Startup then awaited icon decoding and fonts, built the street, shop, stockroom, packing station, register, dog and every customer model, rendered twice and waited for scene readiness before displaying the menu. Even disabled rooms incurred construction and texture costs. The street then kept animating behind the menu.

A cold profile without any saved game reproduced substantial main-thread blocking. Both versions also drew continuously. The tested V0.9 build had a slightly larger initial JavaScript payload, but the timings do not identify a slowdown unique to V0.9. No uncaught exception, runaway migration, duplicate startup or recursive animation loop was observed. Reproduction establishes the expensive work before input. It cannot establish whether a particular phone stalled on shader compilation, ran out of memory or encountered a driver problem.

## Changes

- Paint the inline splash before the menu module runs. Show the official icon with a static CSS background and stop hidden splash animations. Keep the menu independent of image decoding and WebGL.
- The menu owns a single selection promise. Only a confirmed new game or Continue can import the runtime. Settings, name entry and save management are available beforehand. Returning home saves first and reloads to release the graphics context.
- Reuse parsed save data without a second deep clone. Only read the oldest fallback key when needed. Preserve public migration copy semantics and existing storage keys.
- Yield between initialization milestones. Instantiate the checkout on first use and pool shoppers by identity on demand. Share carton geometry, reuse movement vectors and release unused price-label materials.
- Default coarse pointers to Low when no preference exists. Low uses a 680-pixel rendering width cap, no multisample antialiasing, smaller artwork and no texture mipmaps. UI stays at CSS resolution. Medium and High retain higher detail.
- Update clock text at ten-minute boundaries. Limit countdown queries, paused scene rendering and hidden-panel work. Keep simulation time and electricity calculations independent of HUD frequency.

## Reproduction

Use Node 24, npm ci, npm test, npm run build and a Chromium executable specified by CHROMIUM_PATH. Run each tests/browser script separately. Run `node tests/browser/cold.mjs` for the current build. To profile a historical production build, supply its project root as an argument, with the original Vite base path and a built dist directory. The comparison mode stops at name entry. The default test also checks that no engine was requested, creates a shop, reloads and continues.

## Results

Final isolated comparison using local production previews, fresh Chromium sessions, SwiftShader, touch emulation at 873 × 393 and 4× CPU throttling. Each column is one run with the same instrumentation. Menu time ends when the New Game control appears in the DOM. Touch time runs from pointer down through Playwright observing the name form. It includes automation overhead. Resource sizes use encoded JS response bodies only.

| Measurement | V0.8 | V0.9 | V0.9.1 |
|---|---:|---:|---:|
| Navigation to menu (ms) | 5,166 | 5,268 | 332 |
| Used JS heap at menu (MB) | 69.79 | 72.14 | 2.86 |
| Script execution to menu (ms) | 656 | 566 | 18 |
| JS downloaded through menu sample (bytes) | 380,191 | 384,853 | 42,879 |
| WebGL context requests | 1 | 1 | 0 |
| Instrumented GL draws through menu sample | 1,396 | 1,396 | 0 |
| Longest reported task (ms) | 1,505 | 1,413 | none ≥50 |
| Tap to observed name form (ms) | 1,247 | 1,215 | 185 |

Draw calls include startup and an additional 1.5-second observation window. The profiler wraps drawArrays, drawElements and drawElementsInstanced. Heap samples exclude native and GPU allocations. An earlier throttled run also showed the improvement, with menu times of 7.40, 5.07 and 0.47 seconds respectively. Timings vary with host load.

The deferred 3D work still costs time. At 4× throttling, Create shop to storefront took 4.16 seconds (23.9 MB used JS heap). Continue after reload took 3.27 seconds (59.4 MB). These instantaneous samples have no forced garbage collection and cannot establish retained memory. Monitor repeated session changes on actual phones. The local icon is still 1.89 MiB. The deferred 964 kB minified runtime triggers Vite's size warning.

- 48/48 simulation checks passed, TypeScript passed and the production build succeeded. All 15 existing browser scripts and the added cold-start script passed over the course of the hotfix. The final build was used for the isolated comparison.
- Tested blocked JavaScript, failed runtime download, unavailable WebGL, Retry, graphics persistence, legacy migration, new and existing games, touch stocking, pricing, staff, both lanes, closing and settlement. The real-time 873 × 393 shift reached 21:00 after 390.04 seconds with 49 visits and ₱23.40 electricity. Separate tests exercised paid sales. Accelerated day transitions passed at 873 × 393, 960 × 540 and 1280 × 720.
- Short animation callback samples measured 37.6/s in throttled 873 × 393 preparation, 40.1/s in unthrottled 960 × 540 preparation and 24.8/s in the populated 960 × 540 shop. The observed interval between two restocks was 82 ms. Physical Android, GPU memory, sustained FPS, thermal behavior and slow mobile networks remain unverified. The 30 FPS target is unconfirmed.

![Lightweight menu captured from Chromium at 873 by 393](menu.jpg)
