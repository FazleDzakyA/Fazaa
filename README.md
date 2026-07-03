# F-Azaa — Pink Lily Garden 🌸

> A premium personal aesthetic digital experience

## Tech Stack
- Pure HTML5 + CSS3 + Vanilla JavaScript
- No frameworks, no backend
- Ready to deploy on Vercel

## Project Structure
```
f-azaa/
├── index.html          ← Main page (all sections)
├── style.css           ← Full styling & animations
├── script.js           ← All interactivity
├── manifest.json       ← PWA manifest
├── vercel.json         ← Vercel deploy config
└── assets/
    ├── images/         ← Add your 5 photos here (photo1.jpg – photo5.jpg)
    ├── music/          ← Add masa-ini.mp3 here
    ├── icons/          ← favicon.svg
    └── svg/            ← All SVG flower illustrations
        ├── pink-lily.svg
        ├── pink-tulip.svg
        ├── babys-breath.svg
        ├── sakura.svg
        └── petal.svg
```

## Adding Your Photos
Place your photos in `assets/images/`:
- `photo1.jpg`
- `photo2.jpg`
- `photo3.jpg`
- `photo4.jpg`
- `photo5.jpg`

> Any image format works (jpg, jpeg, png, webp). Rename to match exactly.

## Adding Music
Place your audio file in `assets/music/`:
- `masa-ini.mp3`

> The player will be silently ready if the file doesn't exist. It only activates when the file is present.

## Deploy to Vercel
1. Install Vercel CLI: `npm i -g vercel`
2. From the `f-azaa/` folder, run: `vercel`
3. Or drag the folder to [vercel.com/new](https://vercel.com/new) for zero-config deploy

## Features
- 🌸 Pink Lily Garden theme with animated gradient
- 🔮 Glassmorphism UI throughout
- 🎬 7-stage flower growth animation
- 🖼️ Gallery with lightbox (5 slots)
- 💬 Quote carousel (auto-advance)
- ✍️ Typewriter message animation
- 🎵 Premium music player (+ floating mini player)
- 🐣 Easter egg: click F-Azaa logo 7× 
- 🎉 Confetti + petal shower
- 🌟 Final experience on scroll to bottom
- 📱 Mobile-first responsive design
- ⚡ Lighthouse-optimized (no external JS libraries)
