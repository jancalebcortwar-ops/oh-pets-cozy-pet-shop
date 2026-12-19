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
