// Generates editorial-style SVG "product photos" for every seed item:
//   public/items/<id>-1.svg  (garment on hanger / folded)
//   public/items/<id>-2.svg  (fabric close-up with care tag)
// Run: npm run gen:images
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const seed = JSON.parse(readFileSync(join(root, "src/lib/seed.json"), "utf8"));
const out = join(root, "public/items");
mkdirSync(out, { recursive: true });

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function pattern(id, p, c1, c2, scale = 1) {
  const t = scale !== 1 ? ` patternTransform="scale(${scale})"` : "";
  const P = (w, h, body) => `<pattern id="${id}" width="${w}" height="${h}" patternUnits="userSpaceOnUse"${t}><rect width="${w}" height="${h}" fill="${c1}"/>${body}</pattern>`;
  switch (p) {
    case "block": return P(30, 30, `<g fill="${c2}"><circle cx="15" cy="15" r="3"/><circle cx="15" cy="8" r="3.2" opacity=".85"/><circle cx="15" cy="22" r="3.2" opacity=".85"/><circle cx="8" cy="15" r="3.2" opacity=".85"/><circle cx="22" cy="15" r="3.2" opacity=".85"/><circle cx="0" cy="0" r="1.6"/><circle cx="30" cy="30" r="1.6"/><circle cx="30" cy="0" r="1.6"/><circle cx="0" cy="30" r="1.6"/></g>`);
    case "dots": return P(16, 16, `<g fill="${c2}"><circle cx="4" cy="4" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="12" cy="4" r=".9" opacity=".6"/></g>`);
    case "denim": return P(8, 8, `<path d="M0 8 L8 0 M-2 2 L2 -2 M6 10 L10 6" stroke="${c2}" stroke-width="1.4" opacity=".55"/>`);
    case "stripes": return P(18, 18, `<rect x="0" width="7" height="18" fill="${c2}" opacity=".9"/>`);
    case "checks": return P(36, 36, `<rect width="36" height="12" fill="${c2}" opacity=".55"/><rect width="12" height="36" fill="${c2}" opacity=".55"/><path d="M0 24 H36 M24 0 V36" stroke="${c2}" stroke-width="1" opacity=".5"/>`);
    case "floral": return P(44, 44, `<g fill="${c2}"><g transform="translate(14 14)"><circle r="3" fill="#fff" opacity=".7"/><circle cy="-6" r="4"/><circle cx="5.7" cy="-1.9" r="4"/><circle cx="3.5" cy="4.9" r="4"/><circle cx="-3.5" cy="4.9" r="4"/><circle cx="-5.7" cy="-1.9" r="4"/></g><g transform="translate(36 34) scale(.6)"><circle cy="-6" r="4"/><circle cx="5.7" cy="-1.9" r="4"/><circle cx="3.5" cy="4.9" r="4"/><circle cx="-3.5" cy="4.9" r="4"/><circle cx="-5.7" cy="-1.9" r="4"/></g></g>`);
    case "cord": return P(7, 10, `<rect width="2.4" height="10" fill="${c2}" opacity=".6"/>`);
    case "rib": return P(6, 10, `<rect width="2" height="10" fill="${c2}" opacity=".5"/>`);
    case "quilt": return P(28, 28, `<path d="M0 0 L28 28 M28 0 L0 28" stroke="${c2}" stroke-width="1.6" opacity=".55"/>`);
    case "jacquard": return P(26, 26, `<path d="M13 3 L23 13 L13 23 L3 13 Z" fill="none" stroke="${c2}" stroke-width="1.6"/><circle cx="13" cy="13" r="2.4" fill="${c2}"/>`);
    case "border": return P(20, 20, `<circle cx="10" cy="10" r="1.6" fill="${c2}" opacity=".7"/>`);
    default: return P(10, 10, ``);
  }
}

// garment silhouettes drawn in a 300 x 360 box
const SHAPES = {
  tshirt: { d: "M95 55 L128 42 Q150 62 172 42 L205 55 L250 98 L222 128 L205 112 L207 318 Q150 326 93 318 L95 112 L78 128 L50 98 Z", hanger: true,
    extra: (s) => `<path d="M128 42 Q150 62 172 42" fill="none" stroke="${s}" stroke-width="3"/><path d="M95 112 L95 112 M205 112" />` },
  shirt: { d: "M100 50 L130 40 L150 60 L170 40 L200 50 L232 85 L262 300 L236 306 L208 140 L210 325 Q150 332 90 325 L92 140 L64 306 L38 300 L68 85 Z", hanger: true,
    extra: (s, c) => `<path d="M150 62 V325" stroke="${s}" stroke-width="2"/>${[100, 145, 190, 235, 280].map((y) => `<circle cx="150" cy="${y}" r="3.2" fill="${s}"/>`).join("")}<path d="M130 40 L150 66 L136 82 L118 50 Z M170 40 L150 66 L164 82 L182 50 Z" fill="${c}" stroke="${s}" stroke-width="2"/><rect x="104" y="110" width="30" height="32" rx="3" fill="none" stroke="${s}" stroke-width="2"/>` },
  hoodie: { d: "M96 56 L124 44 L176 44 L204 56 L236 90 L262 300 L234 306 L210 150 L212 322 Q150 330 88 322 L90 150 L66 306 L38 300 L64 90 Z", hanger: true,
    extra: (s, c) => `<path d="M114 58 Q112 8 150 6 Q188 8 186 58 Q168 76 150 76 Q132 76 114 58 Z" fill="${c}" stroke="${s}" stroke-width="2"/><path d="M128 62 Q150 34 172 62" fill="none" stroke="${s}" stroke-width="2.5"/><path d="M140 78 V120 M160 78 V120" stroke="${s}" stroke-width="2"/><path d="M108 228 L192 228 L206 290 L94 290 Z" fill="none" stroke="${s}" stroke-width="2.5"/><path d="M90 300 H210" stroke="${s}" stroke-width="2" stroke-dasharray="3 4"/>` },
  jacket: { d: "M100 50 L130 40 L170 40 L200 50 L234 86 L262 300 L236 306 L210 146 L212 324 L88 324 L90 146 L64 306 L38 300 L66 86 Z", hanger: true,
    extra: (s) => `<path d="M130 40 L150 150 L170 40" fill="rgba(0,0,0,.28)"/><path d="M130 40 L114 70 L134 96 L150 150 M170 40 L186 70 L166 96 L150 150" fill="none" stroke="${s}" stroke-width="2.5"/><path d="M150 150 V324" stroke="${s}" stroke-width="2.5"/><rect x="100" y="200" width="36" height="40" rx="4" fill="none" stroke="${s}" stroke-width="2"/><rect x="164" y="200" width="36" height="40" rx="4" fill="none" stroke="${s}" stroke-width="2"/><path d="M88 306 H212" stroke="${s}" stroke-width="2" stroke-dasharray="4 4"/>` },
  kurti: { d: "M115 50 Q150 78 185 50 L222 66 L250 170 L228 178 L210 110 L222 330 Q150 348 78 330 L90 110 L72 178 L50 170 L78 66 Z", hanger: true,
    extra: (s) => `<path d="M115 50 Q150 78 185 50" fill="none" stroke="${s}" stroke-width="3"/><path d="M150 64 V100" stroke="${s}" stroke-width="2.5"/><path d="M80 316 Q150 334 220 316" fill="none" stroke="${s}" stroke-width="2" stroke-dasharray="5 4"/>` },
  kurta: { d: "M112 48 L140 40 L160 40 L188 48 L226 74 L256 250 L232 256 L210 120 L214 340 L86 340 L90 120 L68 256 L44 250 L74 74 Z", hanger: true,
    extra: (s) => `<rect x="136" y="32" width="28" height="12" rx="3" fill="none" stroke="${s}" stroke-width="2.5"/><path d="M150 44 V130" stroke="${s}" stroke-width="2.5"/>${[66, 90, 114].map((y) => `<circle cx="150" cy="${y}" r="3" fill="${s}"/>`).join("")}<path d="M88 330 H212" stroke="${s}" stroke-width="2" stroke-dasharray="5 4"/>` },
  dress: { d: "M118 40 L134 40 Q150 72 166 40 L182 40 L192 120 Q186 140 180 152 L244 332 Q150 352 56 332 L120 152 Q114 140 108 120 Z", hanger: true,
    extra: (s) => `<path d="M118 150 Q150 160 182 150" fill="none" stroke="${s}" stroke-width="5"/><path d="M182 152 L204 196 M178 154 L190 204" stroke="${s}" stroke-width="3.5" stroke-linecap="round"/>` },
  jeans: { d: "M92 30 L208 30 L216 335 L164 335 L150 110 L136 335 L84 335 Z", hanger: false,
    extra: (s) => `<path d="M92 50 H208" stroke="${s}" stroke-width="2.5"/><path d="M150 50 V102 Q150 110 142 112" fill="none" stroke="${s}" stroke-width="2.2"/><path d="M100 54 Q112 92 136 64 M200 54 Q188 92 164 64" fill="none" stroke="${s}" stroke-width="2.2"/><circle cx="150" cy="40" r="3.5" fill="#C9A445"/>${[108, 128, 172, 192].map((x) => `<rect x="${x - 3}" y="30" width="6" height="22" fill="none" stroke="${s}" stroke-width="1.6"/>`).join("")}<path d="M88 318 H134 M166 318 H212" stroke="${s}" stroke-width="2" stroke-dasharray="4 3"/>` },
  lehenga: { d: "M112 74 L188 74 L270 328 Q150 352 30 328 Z", hanger: false,
    extra: (s, c, c2) => `<path d="M44 300 Q150 324 256 300 L270 328 Q150 352 30 328 Z" fill="${c2}"/><path d="M50 290 Q150 312 250 290" fill="none" stroke="${c2}" stroke-width="3" stroke-dasharray="2 6"/><rect x="108" y="64" width="84" height="16" rx="6" fill="${c2}"/><path d="M118 6 L182 6 L192 46 Q150 56 108 46 Z" fill="${c}" stroke="${s}" stroke-width="2"/><path d="M108 46 Q150 56 192 46" fill="none" stroke="${c2}" stroke-width="5"/><path d="M150 80 Q140 200 112 320 M150 80 Q160 200 188 320 M150 80 V330" stroke="${s}" stroke-width="1.5" opacity=".5" fill="none"/>` },
  saree: { d: "M44 150 Q44 136 58 136 L242 136 Q256 136 256 150 L256 290 Q256 304 242 304 L58 304 Q44 304 44 290 Z", hanger: false,
    extra: (s, c, c2) => `<path d="M58 112 L242 112 Q256 112 256 126 L256 136 L44 136 L44 126 Q44 112 58 112 Z" fill="${c}" stroke="${s}" stroke-width="2" opacity=".92"/><path d="M44 268 L256 268 L256 290 Q256 304 242 304 L58 304 Q44 304 44 290 Z" fill="${c2}"/><path d="M44 272 H256 M44 300 H256" stroke="${s}" stroke-width="1.4" stroke-dasharray="3 4"/><path d="M182 136 L256 210 L256 268 L120 136 Z" fill="${c2}" opacity=".85"/><path d="M150 136 L256 242" stroke="${s}" stroke-width="1.2" stroke-dasharray="2 5"/><path d="M44 200 H256" stroke="rgba(0,0,0,.12)" stroke-width="2"/>` },
};

const darken = (hex, amt = 0.35) => {
  const n = parseInt(hex.slice(1), 16);
  const f = (v) => Math.max(0, Math.round(v * (1 - amt)));
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
};

function mainView(it) {
  const W = 600, H = it.h;
  const shape = SHAPES[it.kind];
  const s = darken(it.color, 0.45);
  const scale = Math.min(1.68, (H - 70) / 360);
  const gx = (W - 300 * scale) / 2, gy = (H - 360 * scale) / 2 + 16;
  const hanger = shape.hanger
    ? `<path d="M150 46 L150 24 Q150 10 162 10 Q176 10 175 24" fill="none" stroke="#3A3A36" stroke-width="4" stroke-linecap="round"/><path d="M84 66 L150 40 L216 66" fill="none" stroke="#7A5B3A" stroke-width="7" stroke-linecap="round"/>`
    : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
<defs>${pattern("p", it.pattern, it.color, it.color2)}
<linearGradient id="shade" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".18"/><stop offset=".45" stop-color="#fff" stop-opacity=".08"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></linearGradient>
<radialGradient id="glow" cx=".5" cy=".42" r=".6"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<filter id="ds" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="14" stdDeviation="14" flood-color="#1F3D2B" flood-opacity=".22"/></filter></defs>
<rect width="${W}" height="${H}" fill="${it.bg}"/>
<rect width="${W}" height="${H}" fill="url(#glow)"/>
<path d="M${W * 0.12} ${H * 0.3} Q${W * 0.2} ${H * 0.08} ${W * 0.5} ${H * 0.12} Q${W * 0.86} ${H * 0.14} ${W * 0.88} ${H * 0.45} Q${W * 0.92} ${H * 0.82} ${W * 0.55} ${H * 0.86} Q${W * 0.14} ${H * 0.9} ${W * 0.1} ${H * 0.6} Z" fill="#fff" opacity=".28"/>
<ellipse cx="${W / 2}" cy="${gy + 352 * scale}" rx="${130 * scale}" ry="14" fill="#1F3D2B" opacity=".12"/>
<g transform="translate(${gx} ${gy}) scale(${scale})">${hanger}
<g filter="url(#ds)"><path d="${shape.d}" fill="url(#p)" stroke="${s}" stroke-width="2.4" stroke-linejoin="round"/></g>
<path d="${shape.d}" fill="url(#shade)"/>
${shape.extra(s, it.color, it.color2)}
</g></svg>`;
}

function detailView(it) {
  const W = 600, H = it.h;
  const s = darken(it.color, 0.45);
  const material = esc(it.material);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
<defs>${pattern("p", it.pattern === "border" ? "dots" : it.pattern, it.color, it.color2, 3.2)}
<linearGradient id="fold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset=".5" stop-color="#000" stop-opacity=".25"/><stop offset=".56" stop-color="#fff" stop-opacity=".12"/><stop offset="1" stop-color="#000" stop-opacity=".15"/></linearGradient>
<filter id="ds"><feDropShadow dx="0" dy="10" stdDeviation="10" flood-color="#000" flood-opacity=".25"/></filter></defs>
<rect width="${W}" height="${H}" fill="url(#p)"/>
<rect width="${W}" height="${H}" fill="url(#fold)"/>
<path d="M-20 ${H * 0.32} Q${W * 0.5} ${H * 0.22} ${W + 20} ${H * 0.36}" fill="none" stroke="${s}" stroke-width="3" stroke-dasharray="10 8" opacity=".8"/>
<g transform="translate(${W - 250} ${H - 330}) rotate(-6)" filter="url(#ds)">
<path d="M0 20 Q0 0 20 0 L170 0 Q190 0 190 20 L190 250 Q190 270 170 270 L20 270 Q0 270 0 250 Z" fill="#FBF8F3"/>
<circle cx="95" cy="28" r="9" fill="${it.bg}" stroke="#1F3D2B" stroke-width="2"/>
<path d="M95 19 Q80 -60 140 -110" fill="none" stroke="#1F3D2B" stroke-width="2"/>
<text x="95" y="86" text-anchor="middle" font-family="Georgia, serif" font-size="26" fill="#1F3D2B" font-style="italic">${esc(it.brand.length > 14 ? it.brand.slice(0, 13) + "…" : it.brand)}</text>
<line x1="24" y1="108" x2="166" y2="108" stroke="#1F3D2B" stroke-opacity=".25"/>
<text x="95" y="150" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="13" letter-spacing="3" fill="#1F3D2B" opacity=".7">SIZE</text>
<text x="95" y="186" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="30" font-weight="700" fill="#1F3D2B">${esc(it.size)}</text>
<text x="95" y="232" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="13" fill="#A9502F">${material}</text>
</g></svg>`;
}

for (const it of seed.items) {
  writeFileSync(join(out, `${it.id}-1.svg`), mainView(it));
  writeFileSync(join(out, `${it.id}-2.svg`), detailView(it));
}
console.log(`Generated ${seed.items.length * 2} garment images in public/items`);
