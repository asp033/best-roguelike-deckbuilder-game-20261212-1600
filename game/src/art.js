// All art in the Lantern Archive is drawn in code: layered SVG
// silhouettes lit by lantern glow. No image files, no network.

let uid = 0;
function grad(id, stops) {
  const inner = stops.map(([o, c]) =>
    `<stop offset="${o}" stop-color="${c}"/>`).join('');
  return `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${inner}</linearGradient>`;
}

export function heroArt() {
  const id = 'h' + (uid++);
  return `<svg viewBox="0 0 200 260" class="art-svg" aria-label="The Archivist">
  <defs>${grad(id, [[0, '#3d2b5c'], [1, '#191024']])}
  <radialGradient id="${id}g"><stop offset="0" stop-color="#ffe9a8"/>
  <stop offset="0.4" stop-color="#f5b041" stop-opacity="0.75"/>
  <stop offset="1" stop-color="#f5b041" stop-opacity="0"/></radialGradient></defs>
  <ellipse cx="100" cy="248" rx="62" ry="10" fill="#000" opacity="0.45"/>
  <circle cx="152" cy="128" r="66" fill="url(#${id}g)"/>
  <path d="M100 30 C74 30 62 54 64 84 L52 238 Q100 252 148 238 L136 84 C138 54 126 30 100 30Z"
    fill="url(#${id})" stroke="#0d0817" stroke-width="3"/>
  <path d="M64 84 Q100 104 136 84 L142 150 Q100 168 58 150Z" fill="#2a1c44"/>
  <ellipse cx="100" cy="66" rx="24" ry="28" fill="#e8c39a"/>
  <path d="M76 62 Q78 34 100 32 Q122 34 124 62 Q112 48 100 48 Q88 48 76 62Z" fill="#241536"/>
  <circle cx="91" cy="66" r="3" fill="#241536"/><circle cx="109" cy="66" r="3" fill="#241536"/>
  <path d="M92 80 Q100 85 108 80" stroke="#9c6642" stroke-width="2.5" fill="none" stroke-linecap="round"/>
  <path d="M70 120 L34 168 L46 178 L78 140Z" fill="#2a1c44"/>
  <g><rect x="24" y="160" width="34" height="46" rx="5" fill="#7e5109" stroke="#3d2b05" stroke-width="3"/>
  <rect x="30" y="167" width="22" height="32" rx="3" fill="#f9e79f"/>
  <path d="M41 172 Q47 184 41 194 Q35 184 41 172Z" fill="#e67e22"/>
  <path d="M32 160 Q41 146 50 160" stroke="#3d2b05" stroke-width="3" fill="none"/></g>
  <path d="M130 118 L162 146 L152 158 L124 138Z" fill="#2a1c44"/>
  <g transform="rotate(-8 158 150)"><rect x="138" y="132" width="42" height="54" rx="3"
    fill="#922b21" stroke="#4a100a" stroke-width="3"/>
  <rect x="144" y="138" width="30" height="42" fill="#f4ecd8"/>
  <path d="M148 148h22M148 156h22M148 164h16" stroke="#8a7a5c" stroke-width="2.5"/></g>
  <path d="M64 200 Q100 214 136 200 L138 222 Q100 236 62 222Z" fill="#b7950b" opacity="0.85"/>
  </svg>`;
}

const ENEMY_DRAW = {
  moth: (t) => `
    <ellipse cx="46" cy="86" rx="46" ry="30" fill="${t}" opacity="0.75" transform="rotate(-24 46 86)"/>
    <ellipse cx="154" cy="86" rx="46" ry="30" fill="${t}" opacity="0.75" transform="rotate(24 154 86)"/>
    <ellipse cx="56" cy="140" rx="36" ry="22" fill="${t}" opacity="0.55" transform="rotate(20 56 140)"/>
    <ellipse cx="144" cy="140" rx="36" ry="22" fill="${t}" opacity="0.55" transform="rotate(-20 144 140)"/>
    <circle cx="46" cy="82" r="9" fill="#5d4037"/><circle cx="154" cy="82" r="9" fill="#5d4037"/>
    <ellipse cx="100" cy="128" rx="26" ry="52" fill="#6d5849"/>
    <path d="M84 104h32M82 126h36M84 148h32" stroke="#4a382a" stroke-width="5"/>
    <circle cx="100" cy="72" r="22" fill="#7d6753"/>
    <circle cx="92" cy="70" r="5" fill="#1b120b"/><circle cx="108" cy="70" r="5" fill="#1b120b"/>
    <path d="M88 54 Q70 30 54 34M112 54 Q130 30 146 34" stroke="#4a382a" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  imp: (t) => `
    <path d="M100 196 L58 118 Q60 66 100 60 Q140 66 142 118Z" fill="${t}"/>
    <path d="M66 78 L34 44 L74 52Z" fill="#2e4053"/><path d="M134 78 L166 44 L126 52Z" fill="#2e4053"/>
    <circle cx="84" cy="104" r="8" fill="#f9e79f"/><circle cx="116" cy="104" r="8" fill="#f9e79f"/>
    <circle cx="84" cy="104" r="3.5" fill="#17202a"/><circle cx="116" cy="104" r="3.5" fill="#17202a"/>
    <path d="M78 136 Q100 154 122 136 L114 150 L106 140 L98 152 L90 140 L82 150Z" fill="#17202a"/>
    <path d="M60 150 Q26 168 34 196M140 150 Q174 168 166 196" stroke="${t}" stroke-width="13" fill="none" stroke-linecap="round"/>
    <circle cx="100" cy="176" r="10" fill="#17202a" opacity="0.6"/>`,
  golem: (t) => `
    <rect x="42" y="56" width="116" height="148" rx="10" fill="${t}" stroke="#4a3520" stroke-width="4"/>
    <rect x="42" y="96" width="116" height="9" fill="#4a3520"/>
    <rect x="42" y="146" width="116" height="9" fill="#4a3520"/>
    ${[0, 1, 2, 3, 4].map((i) => `<rect x="${52 + i * 21}" y="64" width="15" height="30" fill="${['#922b21', '#2471a3', '#229954', '#b7950b', '#6c3483'][i]}"/>`).join('')}
    ${[0, 1, 2, 3].map((i) => `<rect x="${56 + i * 25}" y="112" width="17" height="32" fill="${['#1a5276', '#7d6608', '#78281f', '#145a32'][i]}"/>`).join('')}
    <circle cx="82" cy="176" r="7" fill="#f9e79f"/><circle cx="118" cy="176" r="7" fill="#f9e79f"/>
    <path d="M42 90 L14 168 L36 176 L50 120Z" fill="#6e5136"/>
    <path d="M158 90 L186 168 L164 176 L150 120Z" fill="#6e5136"/>
    <rect x="58" y="204" width="26" height="26" fill="#4a3520"/><rect x="116" y="204" width="26" height="26" fill="#4a3520"/>`,
  wraith: (t) => `
    <path d="M100 34 Q142 60 140 120 L150 214 L124 192 L104 218 L86 192 L62 216 L64 118 Q60 58 100 34Z"
      fill="#f7f3e3" opacity="0.92"/>
    <path d="M100 34 Q142 60 140 120 L150 214 L124 192 L104 218 L86 192 L62 216 L64 118 Q60 58 100 34Z"
      fill="none" stroke="#c9bfa5" stroke-width="3"/>
    <ellipse cx="84" cy="98" rx="8" ry="13" fill="#2c2108"/>
    <ellipse cx="116" cy="98" rx="8" ry="13" fill="#2c2108"/>
    <ellipse cx="100" cy="132" rx="9" ry="15" fill="#2c2108"/>
    <path d="M100 20 Q112 36 100 50 Q88 36 100 20Z" fill="#e67e22"/>
    <path d="M100 30 Q106 39 100 46 Q94 39 100 30Z" fill="#f9e79f"/>
    <circle cx="100" cy="36" r="26" fill="${t}" opacity="0.25"/>`,
  serpent: (t) => `
    <path d="M40 208 Q100 168 62 140 Q30 116 66 96 Q104 76 96 44" stroke="${t}"
      stroke-width="30" fill="none" stroke-linecap="round"/>
    <path d="M40 208 Q100 168 62 140 Q30 116 66 96 Q104 76 96 44" stroke="#145a32"
      stroke-width="30" fill="none" stroke-linecap="round" stroke-dasharray="4 26" opacity="0.5"/>
    <path d="M96 30 L128 52 L100 76 L72 54Z" fill="${t}"/>
    <circle cx="96" cy="50" r="5" fill="#f9e79f"/><circle cx="96" cy="50" r="2.4" fill="#0b2e1a"/>
    <path d="M124 54 L152 60 L126 66M152 60 L164 52M152 60 L162 70" stroke="#c0392b" stroke-width="4" fill="none"/>
    <path d="M34 214 L58 196 L64 220Z" fill="#922b21"/>`,
  knight: (t) => `
    <path d="M100 44 L146 66 L140 168 L100 196 L60 168 L54 66Z" fill="#5d6d7e" stroke="#2e4053" stroke-width="4"/>
    <path d="M100 44 L146 66 L140 168 L100 196Z" fill="#46586a"/>
    <rect x="70" y="86" width="60" height="12" rx="6" fill="#17202a"/>
    <circle cx="86" cy="92" r="4" fill="#e74c3c"/><circle cx="114" cy="92" r="4" fill="#e74c3c"/>
    <path d="M100 44 Q92 14 118 6 Q108 26 116 44Z" fill="${t}"/>
    <path d="M150 84 L186 40 L194 48 L164 104Z" fill="#d5d8dc"/>
    <rect x="142" y="98" width="30" height="9" rx="4" transform="rotate(-38 157 102)" fill="#7e5109"/>
    <path d="M54 92 L18 118 L30 176 L58 160Z" fill="${t}" stroke="#4a100a" stroke-width="3"/>
    <path d="M38 118 L34 158M26 132 L50 128" stroke="#f4ecd8" stroke-width="5"/>
    <rect x="70" y="196" width="22" height="34" fill="#2e4053"/><rect x="108" y="196" width="22" height="34" fill="#2e4053"/>`,
  librarian: (t) => `
    <path d="M100 36 C72 36 60 62 62 92 L50 232 Q100 246 150 232 L138 92 C140 62 128 36 100 36Z"
      fill="${t}" stroke="#2c1440" stroke-width="3"/>
    <ellipse cx="100" cy="72" rx="23" ry="27" fill="#d9c7a7"/>
    <circle cx="90" cy="70" r="9" fill="none" stroke="#f4ecd8" stroke-width="3"/>
    <circle cx="110" cy="70" r="9" fill="none" stroke="#f4ecd8" stroke-width="3"/>
    <circle cx="90" cy="70" r="3" fill="#2c1440"/><circle cx="110" cy="70" r="3" fill="#2c1440"/>
    <path d="M88 92 Q100 86 112 92" stroke="#7a5c3e" stroke-width="3" fill="none"/>
    <g transform="rotate(6 100 160)"><rect x="66" y="130" width="68" height="56" rx="4"
      fill="#1a5276" stroke="#0b2c42" stroke-width="3"/>
    <rect x="74" y="138" width="52" height="40" fill="#f4ecd8"/>
    <path d="M80 148h40M80 157h40M80 166h28" stroke="#8a7a5c" stroke-width="3"/></g>
    <path d="M62 140 L40 180M138 140 L160 180" stroke="${t}" stroke-width="15" stroke-linecap="round"/>`,
  curator: (t) => `
    <path d="M100 18 C58 18 40 58 44 104 L30 240 Q100 258 170 240 L156 104 C160 58 142 18 100 18Z"
      fill="#241a1a" stroke="#000" stroke-width="4"/>
    <path d="M44 104 Q100 130 156 104 L164 180 Q100 204 36 180Z" fill="#332222"/>
    <ellipse cx="100" cy="66" rx="27" ry="32" fill="#cbb59a"/>
    <path d="M72 58 Q76 26 100 24 Q124 26 128 58 Q114 40 100 40 Q86 40 72 58Z" fill="#17100f"/>
    <circle cx="89" cy="66" r="4.5" fill="#e74c3c"/><circle cx="111" cy="66" r="4.5" fill="#e74c3c"/>
    <path d="M86 88 Q100 96 114 88" stroke="#5d4037" stroke-width="3.5" fill="none"/>
    <path d="M100 108 L84 150 L100 138 L116 150Z" fill="${t}"/>
    <path d="M40 130 L4 196 L24 208 L54 156Z" fill="#241a1a"/>
    <path d="M160 130 L196 196 L176 208 L146 156Z" fill="#241a1a"/>
    <circle cx="14" cy="204" r="16" fill="#f5b041" opacity="0.35"/>
    <circle cx="186" cy="204" r="16" fill="#f5b041" opacity="0.35"/>
    <path d="M14 190 Q22 204 14 216 Q6 204 14 190Z" fill="#e67e22"/>
    <path d="M186 190 Q194 204 186 216 Q178 204 186 190Z" fill="#e67e22"/>`,
};

export function enemyArt(kind, tint) {
  const draw = ENEMY_DRAW[kind] || ENEMY_DRAW.imp;
  return `<svg viewBox="0 0 200 260" class="art-svg">${draw(tint)}</svg>`;
}

// Card artwork: a small emblem per icon name, drawn on a radial glow.
const ICON_PATHS = {
  flame: 'M50 12 Q72 40 64 66 Q58 86 50 88 Q42 86 36 66 Q28 40 50 12Z',
  page: 'M30 14 h34 l12 14 v58 h-46Z',
  lantern: 'M38 26 h24 v8 h-24Z M34 38 h32 v44 h-32Z M42 90 h16',
  spark: 'M54 10 L30 54 h16 L40 90 L72 42 H54Z',
  sparks: 'M38 14 L24 48 h12 L30 78 L54 40 H40Z M68 22 L56 50 h10 L60 74 L80 44 H68Z',
  shield: 'M50 12 L80 22 V52 Q80 78 50 90 Q20 78 20 52 V22Z',
  index: 'M26 22 h48 M26 40 h48 M26 58 h34 M26 76 h42',
  bomb: 'M50 34 a26 26 0 1 0 0.01 0 M50 34 Q58 18 74 16',
  ink: 'M50 12 Q74 44 74 62 a24 24 0 1 1 -48 0 Q26 44 50 12Z',
  quill: 'M76 12 Q40 26 30 70 L22 90 L42 82 Q84 66 76 12Z',
  twig: 'M28 88 Q44 50 76 24 M44 62 L30 46 M56 46 L46 28',
  venom: 'M42 14 h16 v14 l10 34 a18 18 0 1 1 -36 0 l10 -34Z',
  tome: 'M28 16 h44 v68 h-44Z M28 16 q22 10 44 0',
  glass: 'M34 14 h32 l-6 30 14 8 -24 36 -24 -36 14 -8Z',
  binding: 'M30 14 v72 M30 30 h40 M30 50 h40 M30 70 h40',
  catalog: 'M22 26 h56 M22 44 h56 M22 62 h56 M22 80 h36',
  wick: 'M50 88 V52 M50 16 Q62 32 50 46 Q38 32 50 16Z',
  siphon: 'M26 78 Q50 30 78 22 M62 66 a12 12 0 1 0 0.01 0',
  pyre: 'M50 8 Q78 38 70 64 h-40 Q22 38 50 8Z M24 84 h52 M32 74 l36 14 M68 74 L32 88',
  storm: 'M20 30 q30 -18 60 0 M16 52 q34 -20 68 0 M24 74 q26 -14 52 0',
  oath: 'M50 14 a14 14 0 1 0 0.01 0 M28 88 q4 -34 22 -34 q18 0 22 34',
  steady: 'M50 14 Q66 38 58 60 Q54 70 50 70 Q46 70 42 60 Q34 38 50 14Z M28 84 h44',
  seal: 'M50 16 a26 26 0 1 0 0.01 0 M38 78 l-6 14 18 -8 18 8 -6 -14',
  everburn: 'M28 20 h44 v60 h-44Z M50 30 Q60 44 54 56 Q50 62 46 56 Q40 44 50 30Z',
  heart: 'M50 86 Q16 58 24 34 Q30 16 50 28 Q70 16 76 34 Q84 58 50 86Z',
  damp: 'M30 14 h34 l12 14 v58 h-46Z M38 66 q6 8 12 0 q6 8 12 0',
};

export function cardArt(icon, hue) {
  const path = ICON_PATHS[icon] || ICON_PATHS.flame;
  const id = 'c' + (uid++);
  return `<svg viewBox="0 0 100 100" class="card-art-svg">
  <defs><radialGradient id="${id}"><stop offset="0" stop-color="${hue}" stop-opacity="0.85"/>
  <stop offset="1" stop-color="#14100d" stop-opacity="0.15"/></radialGradient></defs>
  <rect width="100" height="100" fill="url(#${id})"/>
  <path d="${path}" fill="rgba(255,244,214,0.92)" stroke="rgba(20,12,6,0.55)"
    stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>
  </svg>`;
}

// The archive itself: shelves of glowing books receding into dark.
export function backdropArt(variant) {
  const shelves = [];
  const bookColors = ['#7b241c', '#1a5276', '#145a32', '#7d6608', '#4a235a', '#784212', '#154360'];
  let seed = variant === 'boss' ? 77 : variant === 'shop' ? 31 : 13;
  const rand = () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };
  for (let row = 0; row < 4; row++) {
    const y = 60 + row * 150;
    shelves.push(`<rect x="0" y="${y + 104}" width="1280" height="14" fill="#2a1a10"/>`);
    let x = -10;
    while (x < 1290) {
      const w = 16 + rand() * 26;
      const h = 74 + rand() * 30;
      const c = bookColors[Math.floor(rand() * bookColors.length)];
      const lean = rand() < 0.08 ? ` transform="rotate(${rand() * 10 - 5} ${x} ${y + 104})"` : '';
      shelves.push(`<rect x="${x.toFixed(0)}" y="${(y + 104 - h).toFixed(0)}" width="${w.toFixed(0)}" height="${h.toFixed(0)}" fill="${c}" opacity="0.55"${lean}/>`);
      x += w + 3;
    }
  }
  const glow = variant === 'boss' ? '#922b21' : variant === 'rest' ? '#229954' : '#f5b041';
  return `<svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" class="backdrop-svg">
  <defs><radialGradient id="bg-glow" cx="0.5" cy="0.42" r="0.75">
    <stop offset="0" stop-color="${glow}" stop-opacity="0.34"/>
    <stop offset="0.55" stop-color="#1c1410" stop-opacity="0.55"/>
    <stop offset="1" stop-color="#0a0705" stop-opacity="0.96"/>
  </radialGradient></defs>
  <rect width="1280" height="720" fill="#120d0a"/>
  ${shelves.join('')}
  <rect width="1280" height="720" fill="url(#bg-glow)"/>
  </svg>`;
}
