# The Doldrums
### A bottled squall

Late watch. An easterly pushes an 1850s barque into a following sea. The candle on the captain’s desk hardly moves.

## Open it

**Open `The-Doldrums.html` in Chrome, Edge, Firefox, or another WebGL 2 browser.** The generated viewer is a single offline file: no CDN, downloads, assets, or server.

From the source folder, **`node doldrums.mjs --open`** regenerates the HTML and opens it. Requires Node.js 18+ and a WebGL 2 browser. Run without `--open` to build only.

| Input | Action |
|:--|:--|
| Drag / one finger | Orbit 360° and change elevation |
| Wheel / pinch | Move in and out |
| Desk / Bottle | Switch framing |
| Space / Pause | Hold the weather and camera |
| Arrow keys, + / − | Keyboard orbit and zoom |
| H | Hide or restore the on-screen controls |

Slow automatic orbit eases back in about four seconds after input. The weather repeats on a **48-second** clock. Uninterrupted steady automatic orbit takes **96 seconds**. A reduced-motion preference starts the scene paused.

## How it’s built

- **Optics:** Lathed bottle profile, a render-to-texture glass pass, a depth-aware foreground mask, thickness-sensitive screen-space distortion, RGB dispersion at grazing angles, Fresnel reflection, procedural window and flame reflections, and sparse condensation. This is real-time screen-space transmission rather than full path-traced refraction.
- **Storm:** Six harmonics move the water in two dimensions. The shader derives changing normals and breaks up the crest foam. Rain and spray have independent deterministic lifetimes. Four branched flashes light the ship, water, clouds and desk, and bend the candle flame.
- **Ship:** Parameterized molded hull, deck fittings, square and triangular canvas sails, sheets, shrouds, ratlines and a swinging illuminated stern lantern. The hull’s attitude follows water-height samples across its beam and length. Sails flex independently.
- **Desk:** Generated wood grain and bump maps, shaded cork pores, drawn nautical chart, compass markings, cast brass and wax. All scene images are generated from source; the vendor directory contains only the Three.js renderer and its MIT license.
- **Viewer:** WebGL 2, PBR materials, shadow maps, physical camera perspective, muted night grade, slight focus falloff and restrained glow. The viewer lowers its internal rendering resolution if the browser reports software graphics.

## Tests

`validate.cjs` is an optional Playwright QA harness (not required to run the viewer). With Playwright available: `node validate.cjs`. Set `PLAYWRIGHT_PATH` or `CHROMIUM` if your installation requires custom paths. It captures matching quiet and lightning frames at both loop endpoints, checks mouse and emulated mobile touch, and verifies the scene issues no external requests. Results and captures go in `verification/`.

The source files are `core.js` (renderer and materials), `desk.js` (the room and its objects), `ship.js` (the vessel), `storm.js` (bottle and weather), `viewer.js` (camera and controls), `scene.html` (interface), and `doldrums.mjs` (assembler).

## Gallery

![Lightning lights up the ship in its bottle](verification/The-Doldrums-Strike.png)

[Six-second motion preview](The-Doldrums-Preview.mp4) · [Standalone HTML](The-Doldrums.html) · [Editable source ZIP](The-Doldrums-Source.zip)

[Quiet sea](verification/The-Doldrums-Quiet.png) · [Bottle close-up](verification/The-Doldrums-Bottle.png) · [Cork detail](verification/The-Doldrums-Cork.png) · [Reverse angle](verification/The-Doldrums-Reverse.png) · [Mobile portrait](verification/The-Doldrums-Mobile.png)
