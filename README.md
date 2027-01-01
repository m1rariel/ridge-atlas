# Ridge Atlas

[Live demo](https://m1rariel.github.io/ridge-atlas/)

![Ridge Atlas with the Aster Ridge route traced across a mountain panorama](docs/preview.jpg)

An interactive alpine field guide for three imagined trails. The names, elevations, routes and terrain are fictional. The photographs illustrate the landscapes. The site and its trail sheets are unsuitable for navigation.

## Explore

- Use the cover arrows to switch trails. Move the pointer or touch the photograph for a depth effect.
- Choose **Explore trail** to jump to the matching chapter. Scrolling through the guide blends three elevation fields and their route markings.
- Drag the relief horizontally to orbit. On desktop, drag vertically to tilt. The focused map also accepts arrow keys and Home to reset. Touch screens keep vertical page scrolling.
- Compare distance, ascent, summit height, duration, difficulty and season. Open any trail sheet to see waypoints and download a UTF-8 text file generated in the browser.
- Expand the field notes to read about the tree line, scree and valley clouds.

## Development

Use Node.js 20.19+ on the 20.x line or Node.js 22.12+ and npm.

```sh
npm install
npm run dev
```

```sh
npm run build
npm run preview
```

The build runs strict TypeScript checks with `vue-tsc` and writes a static site to `dist/`. Vite uses a relative base so the output can be served from a subdirectory. No backend, API keys or external asset requests are required.

## Rendering

Vue 3 coordinates the cover, chapter scroll position and native dialogs. Three.js renders the cover photograph on a displaced mesh using a hand-defined skyline and sampled image luminance. The cover trace is an SVG illustration. The separate 3D relief uses procedural elevation samples, a custom shader for lighting and contour lines, and textures drawn from route paths. It represents an imagined landscape, not a geographic survey.

Frames are requested in response to interaction and during transitions. With reduced motion enabled, the cover remains still and the relief switches directly between chapters. Without WebGL 2 the cover retains the photograph and route overlay, and Canvas 2D draws a static elevation plan for each chapter.

## Asset sources

The following [Unsplash License](https://unsplash.com/license) photographs are stored locally as WebP. Links point to the original source images.

- [Aster Ridge](https://images.unsplash.com/photo-1483728642387-6c3bdd6c93e5)
- [Moss Pass](https://images.unsplash.com/photo-1469474968028-56623f02e42e)
- [Vale Peak](https://images.unsplash.com/photo-1506905925346-21bda4d32df4)
- [Field notes](https://images.unsplash.com/photo-1519904981063-b0cf448d479e)

Local Latin WOFF2 files from Fontsource are distributed under the SIL Open Font License 1.1.

- [Barlow Condensed](https://fontsource.org/fonts/barlow-condensed) · [License](public/barlow-condensed-LICENSE.txt)
- [Manrope](https://fontsource.org/fonts/manrope) · [License](public/manrope-LICENSE.txt)

The ridge mark, favicon, compass, icons, contour artwork and trail traces were drawn for this project.
