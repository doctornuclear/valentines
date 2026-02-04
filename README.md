# Be My Valentine 💌

Interactive, single-page Valentine experience built with React + Vite.

## Stack

- React + TypeScript
- Framer Motion for transitions
- Web Audio API (custom) for sound effects
- canvas-confetti for celebration effects

## Run locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run preview
```

## Deploy to GitHub Pages

This project uses relative asset paths in production (`base: './'`), so it works on GitHub Pages without extra route config.

```bash
npm run deploy
```

The deploy script publishes the `dist/` folder to the `gh-pages` branch using `gh-pages`.
