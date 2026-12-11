# eljose · v2

Versión interactiva del portafolio (Vite + React + GSAP ScrollTrigger + Lenis).
Sitio principal: https://ejmz216.github.io/eljose/ (versión interactiva).
CV clásico: https://ejmz216.github.io/eljose/classic/ (mismo proyecto, `classic/index.html` y `src/classic/`).
La ruta vieja /eljose/v2/ redirige a la principal.

## Trabajar en local

```bash
cd v2
npm install
npm run dev        # http://localhost:5173/eljose/  y  /eljose/classic/
```

## Publicar

Desde la raíz del repo:

```bash
npm install            # una vez, instala gh-pages
npm run deploy         # compila el sitio (interactivo + clásico) en /site y lo publica en gh-pages
```

## Dónde está cada cosa

- `src/content.js`: todos los textos de la hoja de vida.
- `src/components/`: un componente por capítulo (Oscilloscope, Radar, HciLab, ReqMachine, Payments) más Hero y Contact.
- `src/store.js`: estado compartido de perillas (`K`) y progreso de scroll por capítulo (`P`).
- `src/styles.css`: estilos.
