# Oh! Pets · V0.6 gameplay gallery

Captured with Playwright in Chromium at 960 × 540 using mobile landscape emulation and software WebGL. The captures show the running game. The shop uses a seeded local save so the two builds have the same shelves, reserve boxes, staff and checkout order. New games still start empty.

## Startup

![V0.6 loading screen](v06/loading.jpg)

## In-game comparisons

Tap an image to see it at full resolution. The cashier view shows the customer. The uniform preview shows the employee.

| Scene | [V0.5](https://github.com/jancalebcortwar-ops/oh-pets-cozy-pet-shop/tree/df01639) | V0.6 |
|---|---|---|
| Storefront | ![Before exterior](v05/exterior.jpg) | ![After exterior](v06/exterior.jpg) |
| Sales floor | ![Before interior](v05/interior.jpg) | ![After interior](v06/interior.jpg) |
| Employee | ![Before employee](v05/employee.jpg) | ![After employee](v06/employee.jpg) |
| Shelf and packaging | ![Before shelves](v05/shelves.jpg) | ![After shelves](v06/shelves.jpg) |
| Customer and cashier | ![Before cashier](v05/cashier.jpg) | ![After cashier](v06/cashier.jpg) |
| Cash drawer | ![Before drawer](v05/drawer.jpg) | ![After drawer](v06/drawer.jpg) |
| B1 stockroom | ![Before basement](v05/basement.jpg) | ![After basement](v06/basement.jpg) |
| Wholesaler | ![Before wholesaler](v05/wholesaler.jpg) | ![After wholesaler](v06/wholesaler.jpg) |

## Reproduction

Build the project and run `node tests/browser/visual.mjs`. Use the same script with `--before` only in a checkout of the old release to capture its screens. The script seeds an isolated browser context. Timing, pedestrians, the employee’s walking position and the active loading stage can vary.

The animation callback sample is a diagnostic for this cloud environment. It does not measure performance on an Android GPU.

### Local performance check

The stocked sales floor sample used Chromium with SwiftShader at 960 × 540 and Medium quality. The test measured the elapsed time of 60 animation frame intervals after skipping the first five. The isolated runs measured 9.18 callbacks per second on V0.5 and 8.78 on V0.6. The new scene was slightly slower in this sample. A single run per build is insufficient to infer a stable frame rate or phone performance. No physical Android device was tested.
