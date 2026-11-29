// The wallpaper On shows. It must be pure vector SVG: it fills any window
// (slice) and moves slowly with CSS only.

export type Scene = { id: string; name: string; alt: string; svg: string }

const SUNSET = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
<defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="#2b1b4a"/><stop offset="0.45" stop-color="#b8487a"/><stop offset="0.75" stop-color="#f39a5b"/><stop offset="1" stop-color="#ffd38a"/>
</linearGradient>
<radialGradient id="sun" cx="0.5" cy="0.5" r="0.5">
<stop offset="0" stop-color="#fff4c9"/><stop offset="0.5" stop-color="#ffd27a" stop-opacity="0.9"/><stop offset="1" stop-color="#ff9a5a" stop-opacity="0"/>
</radialGradient>
</defs>
<style>
.cloud { animation: drift 90s linear infinite; }
.c2 { animation-duration: 140s; animation-delay: -60s; }
.sun { animation: glow 12s ease-in-out infinite alternate; transform-origin: 1250px 640px; }
@keyframes drift { from { transform: translateX(-400px); } to { transform: translateX(1900px); } }
@keyframes glow { from { opacity: 0.85; transform: scale(1); } to { opacity: 1; transform: scale(1.06); } }
</style>
<rect width="1600" height="1000" fill="url(#sky)"/>
<circle class="sun" cx="1250" cy="640" r="230" fill="url(#sun)"/>
<g class="cloud" fill="#ffd9c2" opacity="0.35">
<ellipse cx="200" cy="200" rx="160" ry="26"/><ellipse cx="270" cy="185" rx="90" ry="22"/>
</g>
<g class="cloud c2" fill="#ffc7b0" opacity="0.3">
<ellipse cx="300" cy="330" rx="200" ry="22"/><ellipse cx="380" cy="318" rx="110" ry="18"/>
</g>
<path d="M0 760 L180 600 L320 700 L520 520 L700 690 L900 560 L1100 700 L1300 580 L1600 720 L1600 1000 L0 1000 Z" fill="#7a3a6b" opacity="0.75"/>
<path d="M0 840 L240 700 L420 790 L640 660 L860 800 L1080 690 L1320 810 L1600 730 L1600 1000 L0 1000 Z" fill="#4e2552"/>
<path d="M0 920 L300 820 L600 900 L900 830 L1200 910 L1600 840 L1600 1000 L0 1000 Z" fill="#2a1534"/>
</svg>`

// Placeholder until your own picture is traced in: replace this with it.
export const WALLPAPER: Scene = {
  id: 'favorite',
  name: 'Sunset mountains',
  alt: 'Layered purple mountains under a glowing sunset with drifting clouds',
  svg: SUNSET,
}
