import fs from 'node:fs';
import path from 'node:path';

const outDir = path.resolve('C:/Users/G.B/.gemini/antigravity/scratch/aflaben-store/public/images');
fs.mkdirSync(outDir, { recursive: true });

const save = (name, svg) => fs.writeFileSync(path.join(outDir, name), svg.trim(), 'utf8');

// Studio Coffee Bean mini silhouette helper
const beans = (cx, cy, color = '#3C2415', scale = 1) => `
  <g transform="translate(${cx},${cy}) scale(${scale})">
    <g transform="rotate(-18 -24 6)">
      <ellipse cx="-24" cy="6" rx="14" ry="9" fill="${color}"/>
      <path d="M-36 6 Q-24 2 -12 6" stroke="#FAF9F6" stroke-width="1.4" fill="none" opacity="0.38"/>
    </g>
    <g transform="rotate(24 4 12)">
      <ellipse cx="4" cy="12" rx="13" ry="8.5" fill="${color}" opacity="0.92"/>
      <path d="M-7 12 Q4 16 15 12" stroke="#FAF9F6" stroke-width="1.3" fill="none" opacity="0.36"/>
    </g>
    <g transform="rotate(-40 28 4)">
      <ellipse cx="28" cy="4" rx="12" ry="8" fill="${color}" opacity="0.88"/>
      <path d="M18 4 Q28 0 38 4" stroke="#FAF9F6" stroke-width="1.2" fill="none" opacity="0.35"/>
    </g>
  </g>
`;

// 1. Harazi whole beans bag (deep navy matte bag)
save('prod-harazi.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#F7F5EF"/>
      <stop offset="100%" stop-color="#EDE8DA"/>
    </linearGradient>
    <linearGradient id="bag" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#0B1E38"/>
      <stop offset="35%" stop-color="#15325C"/>
      <stop offset="100%" stop-color="#0F2749"/>
    </linearGradient>
    <radialGradient id="sh" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#0F2749" stop-opacity="0.24"/>
      <stop offset="100%" stop-color="#0F2749" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="600" height="600" fill="url(#bg)"/>
  <ellipse cx="300" cy="482" rx="165" ry="26" fill="url(#sh)"/>
  <!-- Bag -->
  <path d="M210 120 L390 120 L402 150 L414 452 Q414 474 392 474 L208 474 Q186 474 186 452 L198 150 Z" fill="url(#bag)"/>
  <path d="M202 150 L398 150" stroke="#E0EBF1" stroke-opacity="0.18" stroke-width="2"/>
  <rect x="206" y="114" width="188" height="18" rx="4" fill="#0B1E38"/>
  <!-- Degassing valve -->
  <circle cx="300" cy="196" r="10" fill="#09172B" stroke="#E0EBF1" stroke-opacity="0.28" stroke-width="1.5"/>
  <circle cx="300" cy="196" r="3" fill="#E0EBF1" fill-opacity="0.25"/>
  <!-- Minimal cream label -->
  <rect x="228" y="242" width="144" height="174" rx="10" fill="#F2EEE2"/>
  <rect x="228" y="242" width="144" height="6" rx="3" fill="#6A4733"/>
  <text x="300" y="294" text-anchor="middle" fill="#0F2749" font-family="IBM Plex Sans Arabic, sans-serif" font-size="28" font-weight="700">أفلابن</text>
  <line x1="256" y1="312" x2="344" y2="312" stroke="#0F2749" stroke-opacity="0.16" stroke-width="1.5"/>
  <text x="300" y="344" text-anchor="middle" fill="#0F2749" font-family="IBM Plex Sans Arabic, sans-serif" font-size="17" font-weight="600">حرازي فاخر</text>
  <text x="300" y="370" text-anchor="middle" fill="#6A4733" font-family="IBM Plex Sans Arabic, sans-serif" font-size="12">حبوب كاملة غير مطحونة</text>
  <rect x="262" y="386" width="76" height="18" rx="9" fill="#E0EBF1"/>
  <text x="300" y="399" text-anchor="middle" fill="#0F2749" font-family="IBM Plex Sans Arabic, sans-serif" font-size="10" font-weight="600">اليمن • مجفف</text>
  ${beans(416, 466, '#432818', 1.15)}
</svg>`);

// 2. Ethiopian / Khawlani cream bag
save('prod-ethiopian.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600">
  <defs>
    <linearGradient id="bg2" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#F6F8FA"/>
      <stop offset="100%" stop-color="#E7EEF3"/>
    </linearGradient>
    <linearGradient id="bag2" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#EAE4D5"/>
      <stop offset="35%" stop-color="#F7F4EC"/>
      <stop offset="100%" stop-color="#E4DEC8"/>
    </linearGradient>
    <radialGradient id="sh2" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#0F2749" stop-opacity="0.18"/>
      <stop offset="100%" stop-color="#0F2749" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="600" height="600" fill="url(#bg2)"/>
  <ellipse cx="300" cy="482" rx="160" ry="24" fill="url(#sh2)"/>
  <path d="M210 120 L390 120 L402 150 L414 452 Q414 474 392 474 L208 474 Q186 474 186 452 L198 150 Z" fill="url(#bag2)" stroke="#DDD6C3" stroke-width="1.5"/>
  <path d="M188 416 L412 416 L414 452 Q414 474 392 474 L208 474 Q186 474 186 452 Z" fill="#0F2749"/>
  <rect x="206" y="114" width="188" height="18" rx="4" fill="#DDD6C3"/>
  <circle cx="300" cy="196" r="10" fill="#DDD6C3" stroke="#0F2749" stroke-opacity="0.18" stroke-width="1.5"/>
  <rect x="232" y="236" width="136" height="150" rx="10" fill="#FFFFFF" stroke="#0F2749" stroke-opacity="0.08"/>
  <text x="300" y="284" text-anchor="middle" fill="#0F2749" font-family="IBM Plex Sans Arabic, sans-serif" font-size="26" font-weight="700">أفلابن</text>
  <text x="300" y="324" text-anchor="middle" fill="#0F2749" font-family="IBM Plex Sans Arabic, sans-serif" font-size="16" font-weight="600">محصول مختص</text>
  <text x="300" y="350" text-anchor="middle" fill="#6A4733" font-family="IBM Plex Sans Arabic, sans-serif" font-size="11.5">حبوب كاملة • تحميص طازج</text>
  <text x="300" y="450" text-anchor="middle" fill="#E0EBF1" font-family="IBM Plex Sans Arabic, sans-serif" font-size="12" letter-spacing="1">البن على أصوله</text>
  ${beans(178, 468, '#5C3A21', 1.1)}
</svg>`);

// 3. Matcha ceremonial tin
save('prod-matcha-tin.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600">
  <defs>
    <linearGradient id="bg3" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#F2F6F3"/>
      <stop offset="100%" stop-color="#E3ECE7"/>
    </linearGradient>
    <linearGradient id="tin" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#0B1E38"/>
      <stop offset="30%" stop-color="#193A68"/>
      <stop offset="100%" stop-color="#0F2749"/>
    </linearGradient>
  </defs>
  <rect width="600" height="600" fill="url(#bg3)"/>
  <ellipse cx="290" cy="458" rx="170" ry="26" fill="#0F2749" fill-opacity="0.14"/>
  <!-- Tin cylinder -->
  <rect x="190" y="210" width="200" height="236" rx="18" fill="url(#tin)"/>
  <ellipse cx="290" cy="212" rx="100" ry="22" fill="#1C3B67"/>
  <ellipse cx="290" cy="212" rx="88" ry="17" fill="#0F2749" stroke="#E0EBF1" stroke-opacity="0.3"/>
  <!-- Label -->
  <rect x="206" y="270" width="168" height="122" rx="10" fill="#F2EEE2"/>
  <rect x="206" y="270" width="168" height="8" rx="4" fill="#3B6E4C"/>
  <text x="290" y="316" text-anchor="middle" fill="#0F2749" font-family="IBM Plex Sans Arabic, sans-serif" font-size="22" font-weight="700">ماتشا</text>
  <text x="290" y="346" text-anchor="middle" fill="#3B6E4C" font-family="IBM Plex Sans Arabic, sans-serif" font-size="14" font-weight="600">درجة احتفالية • يابانية</text>
  <text x="290" y="372" text-anchor="middle" fill="#0F2749" font-opacity="0.6" font-family="IBM Plex Sans Arabic, sans-serif" font-size="11">أفلابن • بدون سكر مضاف</text>
  <!-- Porcelain dish with vivid emerald matcha powder -->
  <ellipse cx="422" cy="434" rx="68" ry="20" fill="#FFFFFF" stroke="#D5DDD8" stroke-width="2"/>
  <path d="M372 430 Q422 372 472 430 Z" fill="#4C8A5B"/>
  <path d="M388 424 Q422 384 456 424 Z" fill="#5CA36C" opacity="0.7"/>
  <circle cx="412" cy="410" r="3" fill="#77BE87" opacity="0.6"/>
  <circle cx="436" cy="418" r="2.5" fill="#77BE87" opacity="0.6"/>
</svg>`);

// 4. Matcha latte pouch
save('prod-matcha-latte.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600">
  <rect width="600" height="600" fill="#F3F6F4"/>
  <ellipse cx="300" cy="472" rx="150" ry="24" fill="#0F2749" fill-opacity="0.12"/>
  <rect x="202" y="138" width="196" height="320" rx="22" fill="#FFFFFF" stroke="#DCE5DF" stroke-width="2"/>
  <rect x="202" y="138" width="196" height="44" rx="22" fill="#E0EBF1"/>
  <rect x="202" y="160" width="196" height="22" fill="#E0EBF1"/>
  <circle cx="300" cy="306" r="64" fill="#3B6E4C" fill-opacity="0.12"/>
  <path d="M256 322 Q300 264 344 322 Z" fill="#4E8E5E"/>
  <text x="300" y="232" text-anchor="middle" fill="#0F2749" font-family="IBM Plex Sans Arabic, sans-serif" font-size="22" font-weight="700">ماتشا لاتيه</text>
  <text x="300" y="388" text-anchor="middle" fill="#0F2749" font-family="IBM Plex Sans Arabic, sans-serif" font-size="14" font-weight="600">أفلابن • يومية ناعمة</text>
  <rect x="248" y="406" width="104" height="24" rx="12" fill="#F2EEE2"/>
  <text x="300" y="422" text-anchor="middle" fill="#3B6E4C" font-family="IBM Plex Sans Arabic, sans-serif" font-size="11" font-weight="600">100 جرام</text>
</svg>`);

// 5. Navy ceramic mug
save('prod-mug-navy.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600">
  <defs>
    <linearGradient id="mbg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#F7F5EF"/>
      <stop offset="100%" stop-color="#E7EDF2"/>
    </linearGradient>
    <linearGradient id="mugn" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#0A1A32"/>
      <stop offset="32%" stop-color="#1A3A68"/>
      <stop offset="100%" stop-color="#0F2749"/>
    </linearGradient>
  </defs>
  <rect width="600" height="600" fill="url(#mbg)"/>
  <ellipse cx="290" cy="458" rx="150" ry="26" fill="#0F2749" fill-opacity="0.18"/>
  <!-- Handle -->
  <path d="M392 252 C464 252 466 376 384 378" fill="none" stroke="#0F2749" stroke-width="26" stroke-linecap="round"/>
  <path d="M392 252 C454 252 456 376 384 378" fill="none" stroke="#1F4173" stroke-width="8" stroke-linecap="round" opacity="0.45"/>
  <!-- Body -->
  <path d="M180 206 L400 206 L390 402 Q388 446 340 446 L240 446 Q192 446 190 402 Z" fill="url(#mugn)"/>
  <ellipse cx="290" cy="206" rx="110" ry="22" fill="#E0EBF1" stroke="#0F2749" stroke-width="2"/>
  <ellipse cx="290" cy="212" rx="96" ry="15" fill="#432818" opacity="0.88"/>
  <text x="290" y="346" text-anchor="middle" fill="#E0EBF1" font-family="IBM Plex Sans Arabic, sans-serif" font-size="30" font-weight="700" opacity="0.92">أفلابن</text>
</svg>`);

// 6. Cream ceramic mug
save('prod-mug-cream.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600">
  <rect width="600" height="600" fill="#EFF3F6"/>
  <ellipse cx="290" cy="458" rx="150" ry="26" fill="#0F2749" fill-opacity="0.14"/>
  <path d="M392 252 C464 252 466 376 384 378" fill="none" stroke="#E8E2D2" stroke-width="26" stroke-linecap="round"/>
  <path d="M180 206 L400 206 L390 402 Q388 446 340 446 L240 446 Q192 446 190 402 Z" fill="#F2EEE2" stroke="#DCD5C2" stroke-width="2"/>
  <ellipse cx="290" cy="206" rx="110" ry="22" fill="#FAF8F2" stroke="#DCD5C2" stroke-width="2"/>
  <ellipse cx="290" cy="212" rx="96" ry="15" fill="#5C3A21" opacity="0.82"/>
  <text x="290" y="346" text-anchor="middle" fill="#0F2749" font-family="IBM Plex Sans Arabic, sans-serif" font-size="30" font-weight="700" opacity="0.88">أفلابن</text>
</svg>`);

// 7. V60 glass dripper + server
save('prod-v60.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600">
  <rect width="600" height="600" fill="#F5F3EC"/>
  <ellipse cx="300" cy="472" rx="140" ry="22" fill="#0F2749" fill-opacity="0.14"/>
  <!-- Server carafe -->
  <path d="M236 286 L364 286 L396 426 Q400 458 368 458 L232 458 Q200 458 204 426 Z" fill="#FFFFFF" fill-opacity="0.7" stroke="#0F2749" stroke-opacity="0.28" stroke-width="3"/>
  <path d="M214 388 L386 388 L394 426 Q397 454 368 454 L232 454 Q203 454 206 426 Z" fill="#6A4733" fill-opacity="0.72"/>
  <!-- Wood collar -->
  <path d="M230 306 L370 306 L374 338 L226 338 Z" fill="#8B6346"/>
  <!-- Handle -->
  <path d="M372 308 C430 308 434 398 394 402" fill="none" stroke="#0F2749" stroke-opacity="0.28" stroke-width="10" stroke-linecap="round"/>
  <!-- V60 Cone -->
  <path d="M188 144 L412 144 L334 274 L266 274 Z" fill="#E0EBF1" fill-opacity="0.58" stroke="#0F2749" stroke-opacity="0.32" stroke-width="3"/>
  <line x1="226" y1="150" x2="282" y2="270" stroke="#FFFFFF" stroke-width="3" opacity="0.8"/>
  <line x1="264" y1="150" x2="294" y2="270" stroke="#FFFFFF" stroke-width="3" opacity="0.7"/>
  <line x1="336" y1="150" x2="306" y2="270" stroke="#FFFFFF" stroke-width="3" opacity="0.7"/>
  <line x1="374" y1="150" x2="318" y2="270" stroke="#FFFFFF" stroke-width="3" opacity="0.8"/>
  <rect x="234" y="272" width="132" height="16" rx="8" fill="#0F2749"/>
</svg>`);

// 8. Gooseneck kettle navy
save('prod-kettle.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600">
  <rect width="600" height="600" fill="#F2F5F7"/>
  <ellipse cx="300" cy="462" rx="155" ry="22" fill="#0F2749" fill-opacity="0.16"/>
  <!-- Gooseneck spout -->
  <path d="M214 400 C138 400 148 250 112 204 L126 196 C168 242 158 378 220 378" fill="#0F2749"/>
  <!-- Wood handle -->
  <path d="M388 264 C462 264 472 396 392 406" fill="none" stroke="#6A4733" stroke-width="24" stroke-linecap="round"/>
  <!-- Kettle body -->
  <path d="M216 254 L384 254 L402 426 Q402 448 378 448 L222 448 Q198 448 198 426 Z" fill="#0F2749"/>
  <rect x="220" y="236" width="160" height="22" rx="8" fill="#183866"/>
  <circle cx="300" cy="216" r="14" fill="#6A4733"/>
  <rect x="294" y="224" width="12" height="16" fill="#6A4733"/>
  <line x1="240" y1="274" x2="228" y2="424" stroke="#E0EBF1" stroke-opacity="0.16" stroke-width="8" stroke-linecap="round"/>
</svg>`);

// 9. Bundle brew kit
save('prod-bundle-brew.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600">
  <rect width="600" height="600" fill="#F2EEE2"/>
  <ellipse cx="300" cy="482" rx="220" ry="26" fill="#0F2749" fill-opacity="0.16"/>
  <!-- Gift box behind -->
  <rect x="116" y="198" width="368" height="262" rx="18" fill="#0F2749"/>
  <text x="300" y="250" text-anchor="middle" fill="#E0EBF1" font-family="IBM Plex Sans Arabic, sans-serif" font-size="22" font-weight="700" opacity="0.55">أفلابن • بكج متكامل</text>
  <!-- Coffee bag left -->
  <rect x="148" y="274" width="118" height="190" rx="12" fill="#FAF9F6" stroke="#0F2749" stroke-opacity="0.12"/>
  <rect x="148" y="422" width="118" height="42" rx="10" fill="#183866"/>
  <text x="207" y="346" text-anchor="middle" fill="#0F2749" font-family="IBM Plex Sans Arabic, sans-serif" font-size="18" font-weight="700">حرازي</text>
  <text x="207" y="370" text-anchor="middle" fill="#6A4733" font-family="IBM Plex Sans Arabic, sans-serif" font-size="11">250 جم</text>
  <!-- V60 center -->
  <path d="M286 286 L402 286 L362 358 L326 358 Z" fill="#E0EBF1" fill-opacity="0.92"/>
  <rect x="306" y="358" width="76" height="106" rx="14" fill="#FFFFFF" fill-opacity="0.88"/>
  <path d="M308 420 L380 420 L380 450 Q380 462 368 462 L320 462 Q308 462 308 450 Z" fill="#6A4733" opacity="0.8"/>
  <!-- Filters box right -->
  <rect x="404" y="318" width="64" height="146" rx="10" fill="#E0EBF1"/>
  <text x="436" y="394" text-anchor="middle" fill="#0F2749" font-family="IBM Plex Sans Arabic, sans-serif" font-size="11" font-weight="700" transform="rotate(-90 436 394)">فلاتر V60</text>
  ${beans(136, 466, '#432818', 0.9)}
</svg>`);

// 10. Bundle morning
save('prod-bundle-morning.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600">
  <rect width="600" height="600" fill="#EEF3F6"/>
  <ellipse cx="300" cy="476" rx="205" ry="26" fill="#0F2749" fill-opacity="0.16"/>
  <path d="M168 176 L310 176 L320 454 Q320 468 304 468 L174 468 Q158 468 158 454 Z" fill="#F2EEE2" stroke="#D5CEBB" stroke-width="2"/>
  <rect x="158" y="408" width="162" height="60" rx="12" fill="#0F2749"/>
  <text x="239" y="286" text-anchor="middle" fill="#0F2749" font-family="IBM Plex Sans Arabic, sans-serif" font-size="24" font-weight="700">أفلابن</text>
  <text x="239" y="320" text-anchor="middle" fill="#6A4733" font-family="IBM Plex Sans Arabic, sans-serif" font-size="13">إثيوبي • 250 جم</text>
  <!-- Navy Mug -->
  <path d="M430 336 C476 336 476 414 426 416" fill="none" stroke="#0F2749" stroke-width="18" stroke-linecap="round"/>
  <path d="M306 296 L432 296 L424 440 Q422 468 394 468 L344 468 Q316 468 314 440 Z" fill="#0F2749"/>
  <ellipse cx="369" cy="296" rx="63" ry="14" fill="#E0EBF1"/>
  <text x="369" y="394" text-anchor="middle" fill="#E0EBF1" font-family="IBM Plex Sans Arabic, sans-serif" font-size="20" font-weight="700">أفلابن</text>
</svg>`);

// 11. Hero Banners (16:9 widescreen, generous clean right side for RTL overlay text)
save('banner-coffee.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 620">
  <defs>
    <linearGradient id="hb1" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0C203D"/>
      <stop offset="55%" stop-color="#0F2749"/>
      <stop offset="100%" stop-color="#193A68"/>
    </linearGradient>
    <radialGradient id="glow1" cx="22%" cy="52%" r="48%">
      <stop offset="0%" stop-color="#E0EBF1" stop-opacity="0.16"/>
      <stop offset="100%" stop-color="#0F2749" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1440" height="620" fill="url(#hb1)"/>
  <rect width="1440" height="620" fill="url(#glow1)"/>
  <!-- Subtle concentric arcs -->
  <circle cx="300" cy="340" r="290" fill="none" stroke="#E0EBF1" stroke-opacity="0.06" stroke-width="2"/>
  <circle cx="300" cy="340" r="390" fill="none" stroke="#E0EBF1" stroke-opacity="0.04" stroke-width="2"/>
  <!-- Left art composition -->
  <g transform="translate(80,60)">
    <rect x="112" y="88" width="214" height="356" rx="20" fill="#F2EEE2"/>
    <rect x="112" y="388" width="214" height="56" rx="14" fill="#6A4733"/>
    <text x="219" y="218" text-anchor="middle" fill="#0F2749" font-family="IBM Plex Sans Arabic, sans-serif" font-size="40" font-weight="700">أفلابن</text>
    <text x="219" y="264" text-anchor="middle" fill="#6A4733" font-family="IBM Plex Sans Arabic, sans-serif" font-size="18">حبوب كاملة طازجة</text>
    <rect x="164" y="294" width="110" height="30" rx="15" fill="#E0EBF1"/>
    <text x="219" y="314" text-anchor="middle" fill="#0F2749" font-family="IBM Plex Sans Arabic, sans-serif" font-size="13" font-weight="700">100g • 250g • 1kg</text>
    <!-- V60 beside bag -->
    <path d="M352 216 L500 216 L448 310 L404 310 Z" fill="#E0EBF1" fill-opacity="0.82"/>
    <rect x="378" y="310" width="96" height="134" rx="18" fill="#FFFFFF" fill-opacity="0.14" stroke="#E0EBF1" stroke-opacity="0.4" stroke-width="2.5"/>
    <path d="M380 390 L472 390 L472 426 Q472 442 456 442 L396 442 Q380 442 380 426 Z" fill="#6A4733" opacity="0.85"/>
    ${beans(320, 456, '#3B2314', 1.4)}
  </g>
</svg>`);

save('banner-matcha.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 620">
  <defs>
    <linearGradient id="hb2" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#E7EFEA"/>
      <stop offset="55%" stop-color="#F2EEE2"/>
      <stop offset="100%" stop-color="#E0EBF1"/>
    </linearGradient>
  </defs>
  <rect width="1440" height="620" fill="url(#hb2)"/>
  <circle cx="290" cy="310" r="260" fill="#3B6E4C" fill-opacity="0.08"/>
  <g transform="translate(90,90)">
    <rect x="92" y="96" width="192" height="270" rx="22" fill="#0F2749"/>
    <rect x="108" y="164" width="160" height="128" rx="12" fill="#F2EEE2"/>
    <rect x="108" y="164" width="160" height="8" rx="4" fill="#3B6E4C"/>
    <text x="188" y="220" text-anchor="middle" fill="#0F2749" font-family="IBM Plex Sans Arabic, sans-serif" font-size="26" font-weight="700">ماتشا</text>
    <text x="188" y="256" text-anchor="middle" fill="#3B6E4C" font-family="IBM Plex Sans Arabic, sans-serif" font-size="14" font-weight="600">احتفالية يابانية</text>
    <!-- Matcha bowl -->
    <path d="M320 278 Q320 388 424 388 Q528 388 528 278 Z" fill="#FFFFFF" stroke="#D3DDD7" stroke-width="3"/>
    <ellipse cx="424" cy="278" rx="104" ry="26" fill="#4B8E5C"/>
    <ellipse cx="424" cy="278" rx="82" ry="18" fill="#63AA74" opacity="0.72"/>
  </g>
</svg>`);

save('banner-shipping.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 620">
  <rect width="1440" height="620" fill="#E0EBF1"/>
  <circle cx="280" cy="310" r="240" fill="#0F2749" fill-opacity="0.06"/>
  <g transform="translate(120,160)">
    <rect x="0" y="60" width="240" height="170" rx="22" fill="#0F2749"/>
    <rect x="24" y="96" width="192" height="14" rx="7" fill="#E0EBF1" fill-opacity="0.35"/>
    <rect x="24" y="130" width="130" height="14" rx="7" fill="#F2EEE2" fill-opacity="0.8"/>
    <circle cx="72" cy="252" r="28" fill="#0F2749"/>
    <circle cx="72" cy="252" r="10" fill="#E0EBF1"/>
    <path d="M240 120 L316 120 L356 178 L356 230 L240 230 Z" fill="#1C3B67"/>
    <path d="M256 142 L308 142 L334 180 L256 180 Z" fill="#E0EBF1" fill-opacity="0.75"/>
    <circle cx="304" cy="252" r="28" fill="#0F2749"/>
    <circle cx="304" cy="252" r="10" fill="#E0EBF1"/>
  </g>
</svg>`);

// 12. Recipe Editorial Art
save('recipe-v60.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 560">
  <rect width="800" height="560" fill="#F2EEE2"/>
  <circle cx="400" cy="280" r="210" fill="#E0EBF1" fill-opacity="0.55"/>
  <!-- Stream -->
  <path d="M510 132 C466 138 418 164 402 250" fill="none" stroke="#85A7BF" stroke-width="6" stroke-linecap="round"/>
  <!-- V60 -->
  <path d="M294 226 L506 226 L432 346 L368 346 Z" fill="#FFFFFF" fill-opacity="0.85" stroke="#0F2749" stroke-opacity="0.22" stroke-width="3"/>
  <rect x="336" y="346" width="128" height="148" rx="22" fill="#FFFFFF" fill-opacity="0.78" stroke="#0F2749" stroke-opacity="0.18" stroke-width="3"/>
  <path d="M340 426 L460 426 L460 468 Q460 490 438 490 L362 490 Q340 490 340 468 Z" fill="#6A4733"/>
  ${beans(210, 466, '#432818', 1.3)}
</svg>`);

save('recipe-matcha.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 560">
  <rect width="800" height="560" fill="#EBF2EE"/>
  <circle cx="400" cy="280" r="210" fill="#FFFFFF" fill-opacity="0.5"/>
  <!-- Layered iced glass -->
  <rect x="308" y="130" width="184" height="320" rx="26" fill="#FFFFFF" stroke="#CFDAD3" stroke-width="3"/>
  <rect x="320" y="294" width="160" height="144" rx="18" fill="#F2EEE2"/>
  <path d="M320 206 Q360 192 400 210 Q440 226 480 204 L480 302 Q435 316 400 296 Q365 280 320 304 Z" fill="#4E8F5E"/>
  <rect x="342" y="176" width="44" height="38" rx="10" fill="#FFFFFF" fill-opacity="0.55" transform="rotate(-12 364 195)"/>
  <rect x="410" y="190" width="40" height="34" rx="10" fill="#FFFFFF" fill-opacity="0.5" transform="rotate(14 430 207)"/>
  <line x1="432" y1="78" x2="394" y2="310" stroke="#0F2749" stroke-width="8" stroke-linecap="round"/>
</svg>`);

save('recipe-espresso.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 560">
  <rect width="800" height="560" fill="#E0EBF1"/>
  <circle cx="400" cy="280" r="200" fill="#0F2749" fill-opacity="0.08"/>
  <rect x="304" y="136" width="192" height="314" rx="28" fill="#FFFFFF" fill-opacity="0.88" stroke="#0F2749" stroke-opacity="0.16" stroke-width="3"/>
  <rect x="318" y="256" width="164" height="182" rx="18" fill="#F2EEE2"/>
  <path d="M318 190 Q365 182 400 194 Q440 206 482 188 L482 268 Q430 282 400 264 Q360 248 318 270 Z" fill="#3B2114"/>
  <!-- Orange wheel accent -->
  <circle cx="456" cy="224" r="34" fill="#D97724" fill-opacity="0.9"/>
  <circle cx="456" cy="224" r="26" fill="#F5A64B" fill-opacity="0.85"/>
  <circle cx="352" cy="340" r="5" fill="#FFFFFF" fill-opacity="0.7"/>
  <circle cx="436" cy="382" r="4" fill="#FFFFFF" fill-opacity="0.7"/>
  <circle cx="386" cy="404" r="6" fill="#FFFFFF" fill-opacity="0.65"/>
</svg>`);

console.log('Generated all Aflaben visual SVGs successfully.');
