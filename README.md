# portofolio-ryns

Personal portfolio of **Ryns** ([@rayenking](https://github.com/rayenking)), live at [itsryns.cyou](https://itsryns.cyou).

Built with Next.js 16 (App Router), React 19, Tailwind CSS v4 and Framer Motion. Light/dark theme, an interactive pixel globe in the hero, and no backend: everything is static.

## Sections

| Section | Component | What it shows |
|---|---|---|
| Hero | `components/Hero.tsx` | Name, tagline, current focus, interactive pixel globe (`PixelGlobe.tsx`) |
| About | `components/About.tsx` | Bio, stats, "Now" card |
| Featured | `components/Featured.tsx` | Case studies: Nabooth, Rynamic, Rynbar, DroidBeam, WhaRa |
| Work | `components/Projects.tsx` | Grid of other projects |
| Toolkit | `components/Stack.tsx` | Tech stack + marquee |
| Contact | `components/Contact.tsx` | Email, socials, footer |

[`/nabooth`](https://itsryns.cyou/nabooth), [`/rynamic`](https://itsryns.cyou/rynamic) and [`/rynbar`](https://itsryns.cyou/rynbar) are pages of their own (`app/nabooth`, `app/rynamic`, `app/rynbar`), laid out by `components/ProductPage.tsx` and listed under My Products in the menu. Each wears the colours of its product (`data-product` in `app/globals.css`).

All three have a live preview of the product to click around in (`#try`). `components/LivePreview.tsx` loads it once the visitor comes near; the code is in `components/live/`:

| File | What it is |
|---|---|
| `rynamic.tsx`, `rynbar.tsx` | The two previews, drawn again from the apps' own sources, with made-up content. When an app changes its look, change it here too |
| `nabooth.tsx` | The booth of Nabooth: template, countdown, strip, share. Drawn after the tablet on nabooth.id, with drawings for guests and no camera |
| `nabooth-qr.ts` | The QR code in it, which opens nabooth.id |
| `rynbar-plan.ts` | Where everything on Rynbar's bar stands, from its `plan.rs` |
| `rynbar-windows.tsx`, `samples.tsx` | Made-up programs, songs and the pretend agent |
| `kit.tsx` | The scaled stage, the flowing colour, sliders |
| `icons.ts` | [Fluent UI System Icons](https://github.com/microsoft/fluentui-system-icons), MIT |
| `scheherazade-new-arabic-400.woff2` | [Scheherazade New](https://software.sil.org/scheherazade/), OFL (licence beside it); only loads when a verse shows |

## Updating content

All content lives as plain arrays at the top of each component:

- **Featured project**: add an entry to `projects` in `components/Featured.tsx`. `mock` picks the preview: `"island"` (animated mock), `"carousel"` or `"duo"` (screenshots listed in `shots`), or `"video"` (file and poster in `video`; it plays muted, sound is a button).
- **Product page**: edit `app/<product>/page.tsx`. A product with a `download` gets a download button, one with a `site` gets a button that opens it. Links, and what the My Products menu lists, are in `lib/products.ts`; the download links follow the newest GitHub release as long as its files keep their names.
- **Project card**: add an entry to `projects` in `components/Projects.tsx`. Add a color to `langColors` for a new language, and update `PUBLIC_REPOS` when the repo count changes.
- **Stack**: edit `techCategories` and `marqueeTech` in `components/Stack.tsx`.
- **Stats / "Now"**: edit `stats` and the "Now" card in `components/About.tsx`.

Images go in `public/`.

## Development

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
npm start        # serve the production build
```

Requires Node.js 20 or later.
