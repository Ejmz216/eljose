# eljose · v2

Versión interactiva del portafolio (Vite + React + GSAP ScrollTrigger + Lenis).
Se publica en https://ejmz216.github.io/eljose/v2/ sin tocar la versión clásica en /eljose/.

## Trabajar en local

```bash
cd v2
npm install
npm run dev        # http://localhost:5173/eljose/v2/
```

## Publicar

Desde la raíz del repo:

```bash
npm install            # una vez, instala gh-pages
npm run deploy:v2      # compila v2 y la sube a gh-pages/v2 (no toca el sitio clásico)
npm run deploy         # compila y publica las dos versiones juntas
```

## Dónde está cada cosa

- `src/content.js`: todos los textos de la hoja de vida.
- `src/components/`: un componente por capítulo (Oscilloscope, Radar, HciLab, ReqMachine, Payments) más Hero y Contact.
- `src/store.js`: estado compartido de perillas (`K`) y progreso de scroll por capítulo (`P`).
- `src/styles.css`: estilos.
