# Steezy Ridge
2.5D mountain-bike stunt game. Vanilla JS + Canvas + WebAudio, built with Vite. No backend, no env vars.

## Run
`npm install && npm run dev`

## Deploy (Cloudflare Pages, connected to GitHub)
Framework preset: None/Vite - Build command: `npm run build` - Output directory: `dist` - Node 18+.

## Controls
W/Up pedal - S/Down brake - A/D lean & rotate in air - Space jump - Shift boost (Drivetrain Lv2) - Q tabletop - E superman (hold in air, release before landing) - R restart - Esc quit run

## Extend
Add trails in `src/data.js` (TRAILS), bikes in BIKES, parts in UPS. Saves live in `src/save.js` (localStorage, one place to swap for cloud saves).
