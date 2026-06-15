/*
 * Canonical WCAG contrast-ratio computation for Phase 4 (Plan 04-05).
 *
 * Pipeline: oklch(L C H) -> OKLab -> linear sRGB -> Rec.709 relative luminance
 * -> WCAG ratio (L_lighter + 0.05) / (L_darker + 0.05).
 *
 * WCAG luminance is computed on LINEARIZED sRGB channels with Rec.709 weights
 * (0.2126 R, 0.7152 G, 0.0722 B) — it is NOT an OKLCH-lightness subtraction
 * (RESEARCH §Contrast Math / §Don't Hand-Roll). This file is the canonical
 * source for the numbers recorded in 04-A11Y-AUDIT.md — never hand-estimate.
 *
 * Uses the standard OKLab <-> linear-sRGB matrices (Björn Ottosson, oklab spec).
 */

// --- OKLCH -> OKLab ---------------------------------------------------------
function oklchToOklab(L, C, Hdeg) {
  const h = (Hdeg * Math.PI) / 180;
  return [L, C * Math.cos(h), C * Math.sin(h)];
}

// --- OKLab -> linear sRGB (Ottosson matrices) -------------------------------
function oklabToLinearSrgb(L, a, b) {
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;

  const l = l_ * l_ * l_;
  const m = m_ * m_ * m_;
  const s = s_ * s_ * s_;

  return [
    +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

// --- Rec.709 relative luminance from linear-sRGB channels -------------------
function relativeLuminance([r, g, b]) {
  const clamp = (x) => Math.min(1, Math.max(0, x));
  return 0.2126 * clamp(r) + 0.7152 * clamp(g) + 0.0722 * clamp(b);
}

function oklchLuminance(L, C, H) {
  const [oL, a, b] = oklchToOklab(L, C, H);
  return relativeLuminance(oklabToLinearSrgb(oL, a, b));
}

function wcagRatio(lum1, lum2) {
  const lighter = Math.max(lum1, lum2);
  const darker = Math.min(lum1, lum2);
  return (lighter + 0.05) / (darker + 0.05);
}

// --- Audited tokens ---------------------------------------------------------
// Canvas: bg-neutral-950 = oklch(0.16 0 0) (UI-SPEC; plan interfaces).
const BG = { label: 'neutral-950', oklch: [0.16, 0, 0] };
const BG_LUM = oklchLuminance(...BG.oklch);

// Tailwind v4 neutral palette is achromatic OKLCH-based grey.
// neutral-400 = oklch(0.708 0 0), neutral-300 = oklch(0.872 0 0).
const tokens = [
  { name: '--color-muted', oklch: [0.72, 0, 0], threshold: 4.5, kind: 'text' },
  { name: 'text-neutral-400', oklch: [0.708, 0, 0], threshold: 4.5, kind: 'text' },
  { name: 'text-neutral-300', oklch: [0.872, 0, 0], threshold: 4.5, kind: 'text' },
  { name: '--color-cat-pbs', oklch: [0.72, 0.21, 25], threshold: 3, kind: 'ui' },
  { name: '--color-cat-promos', oklch: [0.78, 0.18, 60], threshold: 3, kind: 'ui' },
  { name: '--color-cat-branded', oklch: [0.72, 0.18, 180], threshold: 3, kind: 'ui' },
  { name: '--color-cat-docshort', oklch: [0.78, 0.18, 130], threshold: 3, kind: 'ui' },
  { name: '--color-cat-reel', oklch: [0.78, 0.18, 280], threshold: 3, kind: 'ui' },
  { name: '--color-cat-personal', oklch: [0.78, 0.18, 330], threshold: 3, kind: 'ui' },
  { name: '--color-cat-edunon', oklch: [0.78, 0.18, 90], threshold: 3, kind: 'ui' },
  { name: '--color-cat-other', oklch: [0.78, 0.05, 250], threshold: 3, kind: 'ui' },
];

console.log(`Canvas: ${BG.label} = oklch(${BG.oklch.join(' ')})  (relative luminance ${BG_LUM.toFixed(4)})`);
console.log('');

for (const t of tokens) {
  const lum = oklchLuminance(...t.oklch);
  const ratio = wcagRatio(lum, BG_LUM);
  const verdict = ratio >= t.threshold ? 'PASS' : 'FAIL';
  console.log(
    `oklch(${t.oklch.join(' ')}) [${t.name}] vs ${BG.label}: ` +
      `${ratio.toFixed(2)}:1 ${verdict} (threshold ${t.threshold}:1, ${t.kind})`,
  );
}
