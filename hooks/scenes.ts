// Original vector wallpapers. Each one fills any window (slice), keeps its
// subject toward the edges, and moves slowly with CSS only.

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

const OCEAN = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
<defs>
<linearGradient id="night" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="#050b1f"/><stop offset="0.6" stop-color="#14264d"/><stop offset="1" stop-color="#1d3a63"/>
</linearGradient>
<linearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="#16325a"/><stop offset="1" stop-color="#06122a"/>
</linearGradient>
<radialGradient id="halo" cx="0.5" cy="0.5" r="0.5">
<stop offset="0" stop-color="#f4f1dc" stop-opacity="0.55"/><stop offset="1" stop-color="#f4f1dc" stop-opacity="0"/>
</radialGradient>
</defs>
<style>
.wave { animation: sway 14s ease-in-out infinite alternate; }
.w2 { animation-duration: 19s; animation-delay: -7s; }
.w3 { animation-duration: 24s; animation-delay: -3s; }
.star { animation: twinkle 6s ease-in-out infinite alternate; }
.s2 { animation-delay: -2s; } .s3 { animation-delay: -4s; }
.glint { animation: shimmer 5s ease-in-out infinite alternate; }
@keyframes sway { from { transform: translateX(-60px); } to { transform: translateX(60px); } }
@keyframes twinkle { from { opacity: 0.35; } to { opacity: 0.9; } }
@keyframes shimmer { from { opacity: 0.25; } to { opacity: 0.55; } }
</style>
<rect width="1600" height="1000" fill="url(#night)"/>
<g fill="#e8eefc">
<circle class="star" cx="120" cy="90" r="1.6"/><circle class="star s2" cx="300" cy="180" r="1.2"/><circle class="star s3" cx="520" cy="70" r="1.4"/>
<circle class="star s2" cx="720" cy="150" r="1"/><circle class="star" cx="980" cy="60" r="1.5"/><circle class="star s3" cx="1450" cy="120" r="1.3"/>
<circle class="star s3" cx="80" cy="300" r="1.1"/><circle class="star" cx="420" cy="260" r="1"/><circle class="star s2" cx="1520" cy="280" r="1.2"/>
</g>
<circle cx="1280" cy="230" r="180" fill="url(#halo)"/>
<circle cx="1280" cy="230" r="62" fill="#f4f1dc"/>
<rect y="620" width="1600" height="380" fill="url(#sea)"/>
<path class="glint" d="M1240 640 h80 M1225 680 h110 M1250 720 h60 M1210 770 h140 M1240 830 h80" stroke="#f4f1dc" stroke-width="4" stroke-linecap="round"/>
<path class="wave" d="M-100 700 Q100 680 300 700 T700 700 T1100 700 T1500 700 T1900 700 V1000 H-100 Z" fill="#132a4e" opacity="0.7"/>
<path class="wave w2" d="M-100 790 Q100 765 300 790 T700 790 T1100 790 T1500 790 T1900 790 V1000 H-100 Z" fill="#0e2242" opacity="0.8"/>
<path class="wave w3" d="M-100 890 Q100 860 300 890 T700 890 T1100 890 T1500 890 T1900 890 V1000 H-100 Z" fill="#081833"/>
</svg>`

const AURORA = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
<defs>
<linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="#030812"/><stop offset="0.7" stop-color="#0b1f2e"/><stop offset="1" stop-color="#123040"/>
</linearGradient>
<linearGradient id="band1" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="#7cf5c4" stop-opacity="0"/><stop offset="0.5" stop-color="#5df0b0" stop-opacity="0.55"/><stop offset="1" stop-color="#2bb38a" stop-opacity="0"/>
</linearGradient>
<linearGradient id="band2" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="#b48cff" stop-opacity="0"/><stop offset="0.5" stop-color="#9c7bff" stop-opacity="0.4"/><stop offset="1" stop-color="#5df0b0" stop-opacity="0"/>
</linearGradient>
</defs>
<style>
.ribbon { animation: wave 22s ease-in-out infinite alternate; transform-origin: 800px 300px; }
.r2 { animation-duration: 30s; animation-delay: -11s; }
.star { animation: twinkle 7s ease-in-out infinite alternate; }
.s2 { animation-delay: -3s; }
@keyframes wave { from { transform: translateX(-80px) skewX(-6deg); opacity: 0.7; } to { transform: translateX(80px) skewX(6deg); opacity: 1; } }
@keyframes twinkle { from { opacity: 0.3; } to { opacity: 0.85; } }
</style>
<rect width="1600" height="1000" fill="url(#dusk)"/>
<g fill="#dfe9f5">
<circle class="star" cx="90" cy="60" r="1.3"/><circle class="star s2" cx="260" cy="140" r="1"/><circle class="star" cx="610" cy="40" r="1.2"/>
<circle class="star s2" cx="1010" cy="110" r="1.4"/><circle class="star" cx="1330" cy="50" r="1.1"/><circle class="star s2" cx="1540" cy="170" r="1.3"/>
</g>
<path class="ribbon" d="M-100 380 C200 180 500 420 800 240 S1400 160 1700 320 L1700 520 C1400 360 1100 460 800 420 S200 560 -100 560 Z" fill="url(#band1)"/>
<path class="ribbon r2" d="M-100 260 C300 120 600 320 900 160 S1500 120 1700 220 L1700 380 C1400 280 1100 360 850 330 S200 420 -100 420 Z" fill="url(#band2)"/>
<path d="M0 860 L1600 860 L1600 1000 L0 1000 Z" fill="#06121b"/>
<g fill="#081a24">
<path d="M60 870 L100 720 L140 870 Z"/><path d="M130 870 L180 680 L230 870 Z"/><path d="M220 870 L255 760 L290 870 Z"/>
<path d="M1300 870 L1345 700 L1390 870 Z"/><path d="M1380 870 L1430 650 L1480 870 Z"/><path d="M1470 870 L1510 740 L1550 870 Z"/><path d="M1530 870 L1570 690 L1610 870 Z"/>
</g>
</svg>`

const SAKURA = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
<defs>
<linearGradient id="haze" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="#fbe9ef"/><stop offset="0.7" stop-color="#f7d6e0"/><stop offset="1" stop-color="#eec3d1"/>
</linearGradient>
</defs>
<style>
.petal { animation: fall 26s linear infinite; }
.p2 { animation-duration: 34s; animation-delay: -9s; }
.p3 { animation-duration: 30s; animation-delay: -18s; }
.p4 { animation-duration: 38s; animation-delay: -25s; }
@keyframes fall { from { transform: translate(0, -120px) rotate(0deg); } to { transform: translate(-260px, 1150px) rotate(320deg); } }
</style>
<rect width="1600" height="1000" fill="url(#haze)"/>
<circle cx="260" cy="230" r="120" fill="#fff4f6" opacity="0.8"/>
<path d="M1600 120 C1450 160 1380 260 1300 300 M1460 170 C1420 120 1360 100 1300 110 M1380 260 C1340 320 1300 360 1220 380" stroke="#6b4a4f" stroke-width="10" fill="none" stroke-linecap="round"/>
<g fill="#f4a7bd">
<circle cx="1310" cy="295" r="26"/><circle cx="1350" cy="270" r="20"/><circle cx="1300" cy="110" r="22"/><circle cx="1340" cy="100" r="16"/>
<circle cx="1230" cy="378" r="24"/><circle cx="1270" cy="355" r="18"/><circle cx="1440" cy="160" r="22"/><circle cx="1520" cy="140" r="26"/>
</g>
<path d="M0 900 C300 860 600 920 900 880 S1400 860 1600 900 L1600 1000 L0 1000 Z" fill="#e3b3c4"/>
<g fill="#f6b6c8">
<ellipse class="petal" cx="1200" cy="0" rx="9" ry="6"/><ellipse class="petal p2" cx="1420" cy="0" rx="8" ry="5"/>
<ellipse class="petal p3" cx="1000" cy="0" rx="7" ry="5"/><ellipse class="petal p4" cx="1560" cy="0" rx="9" ry="6"/>
<ellipse class="petal p3" cx="600" cy="0" rx="7" ry="5"/><ellipse class="petal p2" cx="300" cy="0" rx="8" ry="5"/>
</g>
</svg>`

export const SCENES: readonly Scene[] = [
  { id: 'sunset', name: 'Sunset mountains', alt: 'Layered purple mountains under a glowing sunset with drifting clouds', svg: SUNSET },
  { id: 'ocean', name: 'Moonlit ocean', alt: 'A calm night sea under a full moon with gently moving waves', svg: OCEAN },
  { id: 'aurora', name: 'Northern lights', alt: 'Green and violet aurora ribbons over a dark pine treeline', svg: AURORA },
  { id: 'sakura', name: 'Cherry blossom', alt: 'A soft pink sky with a blossoming branch and falling petals', svg: SAKURA },
]
