# VANTA · Interactive 3D model showroom

VANTA is a browser-based shop for 12 original 3D models. Rotate a model, try its animation, choose a paint colour and export the customised mesh as a binary glTF file. All geometry is generated in JavaScript with Three.js.

![VANTA showroom with interactive camera and colour controls](docs/showroom.png)

## Try it locally

Use Node.js 22.12 or newer and npm. From the project root run

```sh
npm ci
npm run dev
```

Open the URL printed by Vite, usually [localhost:5173](http://localhost:5173). No environment variables or API keys are needed. A WebGL 2 browser with hardware acceleration provides the interactive viewer. Devices without WebGL 2 use static renders.

The release ZIP also includes **Open-Vanta.html**. Extract it and open it in a desktop browser for an offline preview. Run `npm run offline` to regenerate this file from source.

## Explore the collection

| Category | Models |
| --- | --- |
| Vehicles | Vortex GT, Rift R9, Terra 4X, Apex F1 |
| Characters | Sentinel, Echo Mini |
| Space | Astra X, Orbit IX |
| Tech | Halo S, Kite FPV, Pixel One, Flux Pad |

![All twelve models with category filters and sorting](docs/collection.png)

1. Search for a name or model type. Narrow results by category or sort by price or name.
2. Select a card. Drag the model or focus the canvas and use the arrow keys. Use the orbit, zoom, reset and full-view controls to inspect it.
3. Select a paint swatch. Try **Take off** on Kite FPV or **Wave hello** on Echo Mini.
4. Save a favourite or add a model to the cart. Each model and paint combination can appear once per cart.
5. Enter a display name and complete the simulated checkout. Download GLB files from **My library**.

## How it works

React manages the interface, cart and checkout state. Three.js generates the geometry, materials and camera controls. GSAP animates transitions. Tailwind CSS and custom media queries handle the responsive layout. The viewer renders a single interactive model and uses WebP images for the collection cards.

| Source | Responsibility |
| --- | --- |
| `src/catalog.js` | Persistent IDs, search, filters, sorting and camera framing |
| `src/models.js` | Shared mesh primitives, materials and original four models |
| `src/collection.js` | Eight additional models and their animations |
| `src/viewer.js` | Scene lifecycle, camera, animation and GLB export |
| `src/main.jsx` | React storefront and dialogs |
| `src/store.js` | Browser persistence and formatting |
| `src/style.css` | Responsive interface and motion preferences |
| `public/` | Product thumbnails and fallback previews |

Model IDs are stored as array indices. Append new models to preserve existing carts and orders. Add the corresponding category, camera settings, geometry, animation and preview file.

## Verification and deployment

| Command | Result |
| --- | --- |
| `npm test` | Runs Node tests for the catalogue, geometry, animation transforms and previews |
| `npm run build` | Generates the static site in `dist/` |
| `npm run preview` | Serves the production build locally |
| `npm run offline` | Builds the site and embeds scripts, styles, fonts and previews into one HTML file |

The GitHub Actions workflow performs a clean install, tests and an offline build on pushes and pull requests. For static hosting, publish the contents of `dist/`. The Vite configuration uses relative asset paths for project subdirectories.

## Scope

- This is a frontend portfolio project. The profile is a display name. Checkout simulates an order and collects no payment details.
- Local profiles share the same browser storage. Clearing site data removes the cart, saved items and library. File URL storage varies by browser.
- Downloaded GLBs contain static geometry and selected materials. The interactive animation, camera and studio lighting run in the web viewer.
"# VANTA" 
