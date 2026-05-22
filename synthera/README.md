# Synthera

Studio website — filmmaker, agentes de IA y UGC.

## Estructura
- `index.html` — markup
- `styles.css` — diseño negro/blanco minimalista con glows y gradientes
- `script.js` — scroll-driven canvas con 72 frames del reel
- `frames/` — 72 webp (~30 KB cada uno, 2.2 MB total)

## Local
```bash
python3 -m http.server 8080
```

## Deploy en Vercel
```bash
vercel --prod
```
Static site, sin build step.

