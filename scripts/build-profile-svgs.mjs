import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const assetsDir = resolve(root, 'assets');

const FONT_SANS = "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Segoe UI', Inter, Helvetica, Arial, sans-serif";
const FONT_MONO = "'SF Mono', 'JetBrains Mono', 'Fira Code', ui-monospace, Menlo, Consolas, monospace";

export const THEMES = {
  dark: {
    bg0: '#090D16',
    bg1: '#0F172A',
    panel: '#11192B',
    panelAlt: '#0C1220',
    chipBg: '#152036',
    chipStroke: '#253756',
    border: '#1E2D45',
    borderSoft: '#172338',
    grid: '#38BDF8',
    gridOp: '0.06',
    ink: '#F1F5F9',
    inkSoft: '#94A3B8',
    inkMuted: '#64748B',
    claude: '#E07A5F',
    claudeLight: '#F4A261',
    claudeDark: '#B8553B',
    arcane: '#38BDF8',
    arcaneBright: '#00E5FF',
    violet: '#818CF8',
    emerald: '#34D399',
    termBg: '#070B12',
    termBar: '#0F1624',
    termBorder: '#22334F',
    trackStroke: '#1B2A42',
  },
  light: {
    bg0: '#FCFBF8',
    bg1: '#F1F5FC',
    panel: '#FFFFFF',
    panelAlt: '#F8FAFC',
    chipBg: '#EEF4FC',
    chipStroke: '#CBD5E1',
    border: '#D4DFEE',
    borderSoft: '#E2E8F0',
    grid: '#0284C7',
    gridOp: '0.065',
    ink: '#0F172A',
    inkSoft: '#475569',
    inkMuted: '#64748B',
    claude: '#C85A3B',
    claudeLight: '#E07A5F',
    claudeDark: '#9A3F26',
    arcane: '#0284C7',
    arcaneBright: '#0EA5E9',
    violet: '#4F46E5',
    emerald: '#059669',
    termBg: '#0B101B',
    termBar: '#131C2E',
    termBorder: '#263652',
    trackStroke: '#CBD5E1',
  },
};

export const esc = s => String(s).replace(/[&<>"']/g, c => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&apos;',
}[c]));

export function cornerBrackets(w, h, color, pad = 10, len = 13) {
  return `<g fill="none" stroke="${color}" stroke-width="1.5" stroke-opacity="0.72" stroke-linecap="square">
    <path d="M${pad} ${pad + len}V${pad}H${pad + len}"/>
    <path d="M${w - pad - len} ${pad}H${w - pad}V${pad + len}"/>
    <path d="M${pad} ${h - pad - len}V${h - pad}H${pad + len}"/>
    <path d="M${w - pad - len} ${h - pad}H${w - pad}V${h - pad - len}"/>
  </g>`;
}

export const REDUCED_MOTION_CSS = `
    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after {
        animation: none !important;
        transition: none !important;
      }
    }`;

/* =========================================================================
 * SHARED: FUTURISTIC CLAUDE-CODE-INSPIRED PIXEL-CYBER AI COMPANION STAGE
 * Positioned inside a local coordinate space (0..404, 0..248)
 * ========================================================================= */
function renderCompanionStage(t, idPrefix = 'h') {
  return `
  <!-- Holographic Companion Viewport (404 x 248) -->
  <rect x="0" y="0" width="404" height="248" rx="14" fill="${t.termBg}" stroke="${t.termBorder}" stroke-width="1.25"/>
  <g clip-path="url(#${idPrefix}-stageClip)">
    <!-- Subtle cyber perspective grid inside stage -->
    <rect x="0" y="0" width="404" height="174" fill="url(#${idPrefix}-stageGlow)"/>
    <g stroke="#38BDF8" stroke-opacity="0.08" stroke-width="1">
      <line x1="0" y1="140" x2="404" y2="140"/>
      <line x1="0" y1="154" x2="404" y2="154"/>
      <line x1="0" y1="168" x2="404" y2="168"/>
      <line x1="62" y1="140" x2="18" y2="174"/>
      <line x1="132" y1="140" x2="112" y2="174"/>
      <line x1="202" y1="140" x2="202" y2="174"/>
      <line x1="272" y1="140" x2="292" y2="174"/>
      <line x1="342" y1="140" x2="386" y2="174"/>
    </g>

    <!-- Stage Header Bar -->
    <rect x="0" y="0" width="404" height="28" fill="${t.termBar}"/>
    <line x1="0" y1="28" x2="404" y2="28" stroke="${t.termBorder}" stroke-width="1"/>
    <circle cx="16" cy="14" r="3.4" fill="#FF5F56"/>
    <circle cx="28" cy="14" r="3.4" fill="#FFBD2E"/>
    <circle cx="40" cy="14" r="3.4" fill="#27C93F"/>
    <text x="56" y="17.5" fill="#94A3B8" font-family="${FONT_MONO}" font-size="10" font-weight="600">cngvng-agent · antigravity × claude-code</text>
    <circle cx="356" cy="14" r="3" fill="#34D399" class="pulse"/>
    <text x="392" y="17.5" text-anchor="end" fill="#34D399" font-family="${FONT_MONO}" font-size="9.2" font-weight="700">LIVE</text>

    <!-- Live Cycling Holographic Thought / Status Pills -->
    <g font-family="${FONT_MONO}" font-size="10">
      <g class="thought1">
        <rect x="16" y="42" width="174" height="26" rx="8" fill="#131D31" stroke="#E07A5F" stroke-opacity="0.7" stroke-width="1"/>
        <circle cx="29" cy="55" r="3" fill="#E07A5F"/>
        <text x="39" y="58.5" fill="#F4A261" font-weight="700">✦ thinking · multi-agent</text>
      </g>
      <g class="thought2">
        <rect x="16" y="42" width="174" height="26" rx="8" fill="#102033" stroke="#00E5FF" stroke-opacity="0.7" stroke-width="1"/>
        <circle cx="29" cy="55" r="3" fill="#00E5FF"/>
        <text x="39" y="58.5" fill="#7DD3FC" font-weight="700">⚡ coding · 3D CT / MRI</text>
      </g>
      <g class="thought3">
        <rect x="16" y="42" width="174" height="26" rx="8" fill="#161A36" stroke="#818CF8" stroke-opacity="0.7" stroke-width="1"/>
        <circle cx="29" cy="55" r="3" fill="#818CF8"/>
        <text x="39" y="58.5" fill="#C7D2FE" font-weight="700">◈ fusing · graph RAG</text>
      </g>
      <g class="thought4">
        <rect x="16" y="42" width="174" height="26" rx="8" fill="#0F2420" stroke="#34D399" stroke-opacity="0.75" stroke-width="1"/>
        <circle cx="29" cy="55" r="3" fill="#34D399"/>
        <text x="39" y="58.5" fill="#6EE7B7" font-weight="700">✓ shipped · CI green!</text>
      </g>

      <text x="18" y="88" fill="#64748B" font-size="9" font-weight="600" letter-spacing="0.8">COMPANION // CNG-01</text>
      <text x="18" y="104" fill="#CBD5E1" font-size="9.8">MODE  <tspan fill="#00E5FF" font-weight="700">AUTONOMOUS</tspan></text>
      <text x="18" y="120" fill="#CBD5E1" font-size="9.8">CORE  <tspan fill="#E07A5F" font-weight="700">PYTORCH · LLM</tspan></text>
      <text x="18" y="136" fill="#CBD5E1" font-size="9.8">SYNC  <tspan fill="#34D399" font-weight="700">ACTIVE STREAM</tspan></text>
    </g>

    <!-- Holographic Orbital Rings & Antigravity Emitter Pad (cx=296) -->
    <g transform="translate(296, 108)">
      <circle cx="0" cy="-2" r="58" fill="url(#${idPrefix}-petAura)"/>

      <ellipse cx="0" cy="4" rx="68" ry="20" fill="none" stroke="#38BDF8" stroke-opacity="0.28" stroke-width="1.1" stroke-dasharray="5 5" transform="rotate(-14)"/>
      <ellipse cx="0" cy="4" rx="56" ry="15" fill="none" stroke="#818CF8" stroke-opacity="0.25" stroke-width="1" transform="rotate(14)"/>

      <circle r="3.2" fill="#00E5FF" filter="url(#${idPrefix}-glow)">
        <animateMotion dur="5.2s" repeatCount="indefinite" path="M -66 19 A 68 20 -14 1 1 66 -11 A 68 20 -14 1 1 -66 19"/>
      </circle>
      <circle r="2.6" fill="#E07A5F" filter="url(#${idPrefix}-glow)">
        <animateMotion dur="4.4s" begin="1.4s" repeatCount="indefinite" path="M 54 17 A 56 15 14 1 0 -54 -9 A 56 15 14 1 0 54 17"/>
      </circle>

      <!-- Antigravity emitter base pad -->
      <g transform="translate(0, 46)">
        <ellipse cx="0" cy="0" rx="44" ry="8.5" fill="#00E5FF" fill-opacity="0.12" stroke="#00E5FF" stroke-opacity="0.45" stroke-width="1" class="padPulse"/>
        <ellipse cx="0" cy="0" rx="24" ry="4.5" fill="#00E5FF" fill-opacity="0.24" class="padPulse"/>
      </g>

      <!-- Rising Claude-style pixel sparkles & code bits -->
      <g font-family="${FONT_MONO}" font-weight="700">
        <text x="-44" y="6" fill="#E07A5F" font-size="11" class="sparkA">✦</text>
        <text x="42" y="-4" fill="#00E5FF" font-size="10" class="sparkB">✦</text>
        <rect x="-34" y="-18" width="4" height="4" rx="1" fill="#818CF8" class="sparkC"/>
        <rect x="34" y="10" width="4" height="4" rx="1" fill="#34D399" class="sparkD"/>
        <text x="16" y="-34" fill="#F4A261" font-size="9" class="sparkE">+</text>
        <text x="-22" y="-32" fill="#7DD3FC" font-size="8.5" class="sparkF">·</text>
      </g>

      <!-- THE PIXEL-CYBER AI COMPANION PET -->
      <g class="petFloat">
        <rect x="-17" y="25" width="8" height="6" rx="3" fill="#00E5FF" fill-opacity="0.7" class="thruster"/>
        <rect x="9" y="25" width="8" height="6" rx="3" fill="#00E5FF" fill-opacity="0.7" class="thruster"/>

        <rect x="-19" y="21" width="12" height="6" rx="2.5" fill="#B8553B"/>
        <rect x="7" y="21" width="12" height="6" rx="2.5" fill="#B8553B"/>

        <rect x="-21" y="-39" width="4" height="11" rx="2" fill="#E07A5F"/>
        <circle cx="-19" cy="-41" r="3.4" fill="#00E5FF" class="pulse"/>
        <rect x="17" y="-39" width="4" height="11" rx="2" fill="#E07A5F"/>
        <circle cx="19" cy="-41" r="3.4" fill="#F4A261" class="pulse"/>

        <rect x="-36" y="-14" width="7" height="14" rx="2.5" fill="#C85A3B"/>
        <rect x="29" y="-14" width="7" height="14" rx="2.5" fill="#C85A3B"/>
        <rect x="-35" y="-10" width="2.5" height="6" rx="1" fill="#00E5FF" fill-opacity="0.8"/>
        <rect x="32.5" y="-10" width="2.5" height="6" rx="1" fill="#00E5FF" fill-opacity="0.8"/>

        <rect x="-30" y="-29" width="60" height="50" rx="11" fill="url(#${idPrefix}-petBody)" stroke="#F4A261" stroke-opacity="0.55" stroke-width="1"/>
        <rect x="-22" y="-26" width="44" height="3.5" rx="1.75" fill="#FFFFFF" fill-opacity="0.22"/>

        <rect x="-23" y="-18" width="46" height="26" rx="6.5" fill="#060A13" stroke="#38BDF8" stroke-opacity="0.45" stroke-width="1"/>

        <g class="eyeScan">
          <g class="eyeBlink">
            <rect x="-15" y="-11" width="8.5" height="10" rx="2.8" fill="#00E5FF" filter="url(#${idPrefix}-glow)"/>
            <rect x="-13.5" y="-9.5" width="3" height="3" rx="1" fill="#FFFFFF" fill-opacity="0.9"/>
            <rect x="6.5" y="-11" width="8.5" height="10" rx="2.8" fill="#00E5FF" filter="url(#${idPrefix}-glow)"/>
            <rect x="8" y="-9.5" width="3" height="3" rx="1" fill="#FFFFFF" fill-opacity="0.9"/>
          </g>
        </g>

        <rect x="-19" y="1" width="4" height="2.4" rx="1.2" fill="#E07A5F" fill-opacity="0.85"/>
        <rect x="15" y="1" width="4" height="2.4" rx="1.2" fill="#E07A5F" fill-opacity="0.85"/>
        <rect x="-4" y="1.5" width="8" height="2.2" rx="1.1" fill="#34D399" class="mouthPulse"/>

        <rect x="-12" y="12.5" width="24" height="4" rx="2" fill="#0B1220"/>
        <rect x="-9" y="13.5" width="18" height="2" rx="1" fill="#38BDF8" class="pulse"/>

        <rect x="-44" y="5" width="11" height="8" rx="3" fill="#F4A261" stroke="#E07A5F" stroke-width="0.8" class="handL"/>
        <rect x="33" y="5" width="11" height="8" rx="3" fill="#F4A261" stroke="#E07A5F" stroke-width="0.8" class="handR"/>

        <polygon points="-24,18 24,18 30,27 -30,27" fill="#00E5FF" fill-opacity="0.14" stroke="#00E5FF" stroke-opacity="0.55" stroke-width="0.9"/>
        <line x1="-16" y1="21.5" x2="16" y2="21.5" stroke="#7DD3FC" stroke-width="1.2" stroke-dasharray="4 3"/>
        <line x1="-18" y1="24.5" x2="12" y2="24.5" stroke="#E07A5F" stroke-width="1.2" stroke-dasharray="6 3"/>
      </g>
    </g>

    <!-- Bottom Integrated Live Claude Code Command Strip -->
    <line x1="0" y1="174" x2="404" y2="174" stroke="${t.termBorder}" stroke-width="1"/>
    <rect x="0" y="175" width="404" height="73" fill="#060A11"/>

    <rect x="8" y="182" width="388" height="19" rx="4" fill="url(#${idPrefix}-cmdFocus)" class="cmdSweep"/>

    <g font-family="${FONT_MONO}" font-size="10.8">
      <text x="16" y="195" fill="#E07A5F" font-weight="700">❯</text>
      <text x="31" y="195" fill="#F1F5F9" font-weight="600">cngvng ship --agents --3d-vlm</text>
      <text x="388" y="195" text-anchor="end" fill="#34D399" font-size="9.5" font-weight="700">PASS</text>

      <text x="16" y="216" fill="#64748B" font-size="9.5" font-weight="600">PIPELINE</text>
      <rect x="74" y="208.5" width="234" height="7" rx="3.5" fill="#172338"/>
      <rect x="74" y="208.5" width="234" height="7" rx="3.5" fill="url(#${idPrefix}-accentBar)"/>
      <g clip-path="url(#${idPrefix}-execClip)">
        <rect x="74" y="208.5" width="84" height="7" fill="#FFFFFF" fill-opacity="0.36" class="barShimmer"/>
      </g>
      <text x="388" y="215.5" text-anchor="end" fill="#38BDF8" font-size="9.5" font-weight="700">CI GREEN</text>

      <text x="16" y="236" fill="#E07A5F" font-weight="700">❯</text>
      <rect x="31" y="225.5" width="7" height="12.5" rx="1.5" fill="#00E5FF" class="blink"/>
      <text x="46" y="236" fill="#64748B" font-size="9.6">autonomous · typed · reproducible</text>
      <text x="388" y="236" text-anchor="end" fill="#38BDF8" font-size="9.4">portfolio ↗</text>
    </g>
  </g>
`;
}

const COMPANION_CSS = `
    .pulse { animation: pulse 2.2s ease-in-out infinite; }
    .blink { animation: blink 1.05s steps(1, end) infinite; }
    .petFloat { animation: petFloat 3.4s ease-in-out infinite; }
    .padPulse { transform-box: fill-box; transform-origin: center; animation: padPulse 3.4s ease-in-out infinite; }
    .eyeBlink { transform-box: fill-box; transform-origin: center; animation: eyeBlink 4.2s ease-in-out infinite; }
    .eyeScan { animation: eyeScan 6.4s ease-in-out infinite; }
    .handL { animation: handL 1.1s ease-in-out infinite; }
    .handR { animation: handR 1.1s ease-in-out infinite; }
    .thruster { animation: thruster 0.9s ease-in-out infinite; }
    .mouthPulse { transform-box: fill-box; transform-origin: center; animation: mouthPulse 1.8s ease-in-out infinite; }
    .sparkA { animation: rise 3.2s ease-out infinite; }
    .sparkB { animation: rise 3.6s ease-out 0.9s infinite; }
    .sparkC { animation: rise 3.0s ease-out 1.5s infinite; }
    .sparkD { animation: rise 3.4s ease-out 2.1s infinite; }
    .sparkE { animation: rise 2.8s ease-out 0.4s infinite; }
    .sparkF { animation: rise 3.1s ease-out 1.8s infinite; }
    .thought1 { animation: cycle1 12s ease-in-out infinite; }
    .thought2 { animation: cycle2 12s ease-in-out infinite; }
    .thought3 { animation: cycle3 12s ease-in-out infinite; }
    .thought4 { animation: cycle4 12s ease-in-out infinite; }
    .cmdSweep { animation: cmdSweep 4.8s ease-in-out infinite; }
    .barShimmer { animation: barShim 2.6s ease-in-out infinite; }

    @keyframes pulse { 0%,100% { opacity: 1; } 50% { opacity: 0.3; } }
    @keyframes blink { 0%,49% { opacity: 1; } 50%,100% { opacity: 0; } }
    @keyframes petFloat { 0%,100% { transform: translateY(0px); } 50% { transform: translateY(-7px); } }
    @keyframes padPulse { 0%,100% { transform: scale(1); opacity: 0.95; } 50% { transform: scale(0.84); opacity: 0.55; } }
    @keyframes eyeBlink { 0%,88%,100% { transform: scaleY(1); } 93% { transform: scaleY(0.12); } }
    @keyframes eyeScan { 0%,35%,100% { transform: translateX(0px); } 48%,58% { transform: translateX(-2.6px); } 72%,82% { transform: translateX(2.6px); } }
    @keyframes handL { 0%,100% { transform: translateY(0px) rotate(0deg); } 50% { transform: translateY(3.5px) rotate(-6deg); } }
    @keyframes handR { 0%,100% { transform: translateY(3.5px) rotate(6deg); } 50% { transform: translateY(0px) rotate(0deg); } }
    @keyframes thruster { 0%,100% { opacity: 0.85; transform: scaleY(1); } 50% { opacity: 0.4; transform: scaleY(0.7); } }
    @keyframes mouthPulse { 0%,100% { transform: scaleX(1); } 50% { transform: scaleX(0.6); } }
    @keyframes rise {
      0% { transform: translateY(10px) scale(0.7); opacity: 0; }
      20% { opacity: 1; }
      85% { opacity: 0.85; }
      100% { transform: translateY(-30px) scale(1.1); opacity: 0; }
    }
    @keyframes cycle1 { 0%,22% { opacity: 1; } 25%,97% { opacity: 0; } 100% { opacity: 1; } }
    @keyframes cycle2 { 0%,22% { opacity: 0; } 25%,47% { opacity: 1; } 50%,100% { opacity: 0; } }
    @keyframes cycle3 { 0%,47% { opacity: 0; } 50%,72% { opacity: 1; } 75%,100% { opacity: 0; } }
    @keyframes cycle4 { 0%,72% { opacity: 0; } 75%,97% { opacity: 1; } 100% { opacity: 0; } }
    @keyframes cmdSweep { 0%,45%,100% { transform: translateY(0px); opacity: 0.85; } 55%,90% { transform: translateY(41px); opacity: 0.6; } }
    @keyframes barShim { 0% { transform: translateX(-90px); } 100% { transform: translateX(260px); } }
    @media (prefers-reduced-motion: reduce) {
      .thought1 { opacity: 1 !important; }
      .thought2, .thought3, .thought4 { opacity: 0 !important; }
    }
`;

/* =========================================================================
 * 1. DESKTOP HERO (960 x 340) — VNPT AI & PHENIKAA UNIVERSITY + AI PET
 * ========================================================================= */
function renderHero(mode) {
  const t = THEMES[mode];
  const W = 960;
  const H = 340;
  const isDark = mode === 'dark';

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="hero-title hero-desc">
  <title id="hero-title">Tuan-Cuong Vuong (@cngvng) — Research Engineer at VNPT AI &amp; Research Assistant at Phenikaa University</title>
  <desc id="hero-desc">Futuristic AI Systems Builder command surface featuring the animated CNG-01 cyber companion, multi-agent systems, 3D medical VLMs, and self-hosted AI infrastructure.</desc>
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${t.bg0}"/>
      <stop offset="100%" stop-color="${t.bg1}"/>
    </linearGradient>
    <linearGradient id="h-accentBar" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${t.claude}"/>
      <stop offset="50%" stop-color="${t.arcane}"/>
      <stop offset="100%" stop-color="${t.violet}"/>
    </linearGradient>
    <linearGradient id="scanGrad" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${t.claude}" stop-opacity="0"/>
      <stop offset="45%" stop-color="${t.arcaneBright}" stop-opacity="0.95"/>
      <stop offset="100%" stop-color="${t.violet}" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="h-petBody" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#F08B6E"/>
      <stop offset="100%" stop-color="#C85A3B"/>
    </linearGradient>
    <radialGradient id="h-stageGlow" cx="0.73" cy="0.52" r="0.52">
      <stop offset="0%" stop-color="#00E5FF" stop-opacity="0.14"/>
      <stop offset="65%" stop-color="#818CF8" stop-opacity="0.05"/>
      <stop offset="100%" stop-color="#070B12" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="h-petAura" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0%" stop-color="#00E5FF" stop-opacity="0.22"/>
      <stop offset="55%" stop-color="#E07A5F" stop-opacity="0.09"/>
      <stop offset="100%" stop-color="#070B12" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="h-cmdFocus" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#38BDF8" stop-opacity="0.2"/>
      <stop offset="70%" stop-color="#38BDF8" stop-opacity="0.04"/>
      <stop offset="100%" stop-color="#38BDF8" stop-opacity="0"/>
    </linearGradient>
    <radialGradient id="orbA" cx="0.14" cy="0.18" r="0.5">
      <stop offset="0%" stop-color="${t.claude}" stop-opacity="${isDark ? '0.13' : '0.08'}"/>
      <stop offset="100%" stop-color="${t.claude}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="orbB" cx="0.88" cy="0.82" r="0.5">
      <stop offset="0%" stop-color="${t.arcane}" stop-opacity="${isDark ? '0.14' : '0.08'}"/>
      <stop offset="100%" stop-color="${t.arcane}" stop-opacity="0"/>
    </radialGradient>
    <pattern id="dots" width="24" height="24" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="1" fill="${t.grid}" fill-opacity="${t.gridOp}"/>
    </pattern>
    <filter id="h-glow" x="-60%" y="-60%" width="220%" height="220%">
      <feGaussianBlur stdDeviation="2.2" result="b"/>
      <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
    <clipPath id="cardClip"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="18"/></clipPath>
    <clipPath id="h-stageClip"><rect x="0" y="0" width="404" height="248" rx="14"/></clipPath>
    <clipPath id="h-execClip"><rect x="74" y="208.5" width="234" height="7" rx="3.5"/></clipPath>
  </defs>

  <style>
    .scan { animation: scan 5.8s ease-in-out infinite; }
    @keyframes scan { 0% { transform: translateX(-280px); opacity: 0; } 12% { opacity: 1; } 88% { opacity: 1; } 100% { transform: translateX(980px); opacity: 0; } }
    ${COMPANION_CSS}
    ${REDUCED_MOTION_CSS}
  </style>

  <g clip-path="url(#cardClip)">
    <rect width="${W}" height="${H}" fill="url(#bg)"/>
    <rect width="${W}" height="${H}" fill="url(#dots)"/>
    <rect width="${W}" height="${H}" fill="url(#orbA)"/>
    <rect width="${W}" height="${H}" fill="url(#orbB)"/>
    <rect x="0" y="0" width="270" height="2.5" fill="url(#scanGrad)" class="scan"/>
  </g>

  <rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="18" fill="none" stroke="${t.border}" stroke-width="1.2"/>
  ${cornerBrackets(W, H, t.arcane, 10, 14)}

  <!-- Top HUD bar -->
  <g font-family="${FONT_MONO}">
    <circle cx="34" cy="30" r="4.4" fill="${t.claude}" fill-opacity="0.92"/>
    <circle cx="50" cy="30" r="4.4" fill="${t.arcane}" fill-opacity="0.82"/>
    <circle cx="66" cy="30" r="4.4" fill="${t.emerald}" fill-opacity="0.85"/>
    <text x="84" y="34" fill="${t.inkMuted}" font-size="11" font-weight="600" letter-spacing="1.4">CNGVNG // BUILDER-OS · AGENTIC &amp; MULTIMODAL SYSTEMS</text>

    <rect x="734" y="17" width="194" height="24" rx="12" fill="${t.chipBg}" stroke="${t.chipStroke}" stroke-width="1"/>
    <circle cx="750" cy="29" r="3.6" fill="${t.emerald}" class="pulse"/>
    <text x="762" y="33" fill="${t.ink}" font-size="10.2" font-weight="700" letter-spacing="0.9">SYSTEM ONLINE · SHIPPING</text>
  </g>
  <line x1="28" y1="49" x2="${W - 28}" y2="49" stroke="${t.borderSoft}" stroke-width="1"/>

  <!-- Left column: Builder Identity -->
  <g font-family="${FONT_SANS}">
    <rect x="34" y="76" width="52" height="3.5" rx="1.75" fill="url(#h-accentBar)"/>
    <path d="M98 71.5 L99.7 75.8 L104 77.5 L99.7 79.2 L98 83.5 L96.3 79.2 L92 77.5 L96.3 75.8 Z" fill="${t.claude}"/>
    <text x="110" y="81.5" fill="${t.claude}" font-family="${FONT_MONO}" font-size="11.2" font-weight="700" letter-spacing="1.6">AI SYSTEMS BUILDER · RESEARCH ENGINEER</text>

    <text x="34" y="132" fill="${t.ink}" font-size="42" font-weight="800" letter-spacing="-1.3">Tuan-Cuong Vuong</text>
    <text x="36" y="160" fill="${t.arcane}" font-family="${FONT_MONO}" font-size="13" font-weight="600">@cngvng · Multi-Agent · 3D Medical VLMs · LLM Infra</text>

    <text x="36" y="196" fill="${t.inkSoft}" font-size="14.5">Engineering end-to-end AI systems — turning frontier</text>
    <text x="36" y="218" fill="${t.inkSoft}" font-size="14.5">research into reproducible open-source &amp; production stacks.</text>

    <!-- Two Clean Current Roles: VNPT AI & Phenikaa University -->
    <g font-family="${FONT_MONO}" font-size="10.5">
      <rect x="36" y="244" width="214" height="30" rx="7.5" fill="${t.chipBg}" stroke="${t.chipStroke}"/>
      <circle cx="50" cy="259" r="3.2" fill="${t.claude}"/>
      <text x="61" y="262.8" fill="${t.ink}" font-weight="600">Research Engineer · VNPT AI</text>

      <rect x="258" y="244" width="242" height="30" rx="7.5" fill="${t.chipBg}" stroke="${t.chipStroke}"/>
      <circle cx="272" cy="259" r="3.2" fill="${t.arcane}"/>
      <text x="283" y="262.8" fill="${t.ink}" font-weight="600">Research Assistant · Phenikaa</text>
    </g>

    <text x="36" y="304" fill="${t.inkMuted}" font-family="${FONT_MONO}" font-size="10.2" letter-spacing="0.6">HANOI, VN · OPEN TO AI SYSTEMS ENGINEERING &amp; RESEARCH COLLABORATIONS</text>
  </g>

  <!-- Right column: Living Futuristic AI Companion Stage -->
  <g transform="translate(524, 66)">
    ${renderCompanionStage(t, 'h')}
  </g>
</svg>
`;
}

/* =========================================================================
 * 1B. MOBILE HERO (460 x 544) — VNPT AI & PHENIKAA UNIVERSITY + AI PET
 * ========================================================================= */
function renderHeroMobile(mode) {
  const t = THEMES[mode];
  const W = 460;
  const H = 544;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="herom-title herom-desc">
  <title id="herom-title">Tuan-Cuong Vuong (@cngvng) — AI Systems Builder</title>
  <desc id="herom-desc">Mobile AI Systems Builder banner for Tuan-Cuong Vuong (VNPT AI, Phenikaa University) with animated CNG-01 cyber companion.</desc>
  <defs>
    <linearGradient id="mbg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${t.bg0}"/>
      <stop offset="100%" stop-color="${t.bg1}"/>
    </linearGradient>
    <linearGradient id="m-accentBar" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${t.claude}"/>
      <stop offset="50%" stop-color="${t.arcane}"/>
      <stop offset="100%" stop-color="${t.violet}"/>
    </linearGradient>
    <linearGradient id="mscan" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${t.claude}" stop-opacity="0"/>
      <stop offset="50%" stop-color="${t.arcaneBright}" stop-opacity="0.95"/>
      <stop offset="100%" stop-color="${t.violet}" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="m-petBody" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#F08B6E"/>
      <stop offset="100%" stop-color="#C85A3B"/>
    </linearGradient>
    <radialGradient id="m-stageGlow" cx="0.73" cy="0.52" r="0.52">
      <stop offset="0%" stop-color="#00E5FF" stop-opacity="0.14"/>
      <stop offset="65%" stop-color="#818CF8" stop-opacity="0.05"/>
      <stop offset="100%" stop-color="#070B12" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="m-petAura" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0%" stop-color="#00E5FF" stop-opacity="0.22"/>
      <stop offset="55%" stop-color="#E07A5F" stop-opacity="0.09"/>
      <stop offset="100%" stop-color="#070B12" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="m-cmdFocus" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#38BDF8" stop-opacity="0.2"/>
      <stop offset="70%" stop-color="#38BDF8" stop-opacity="0.04"/>
      <stop offset="100%" stop-color="#38BDF8" stop-opacity="0"/>
    </linearGradient>
    <pattern id="mdots" width="24" height="24" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="1" fill="${t.grid}" fill-opacity="${t.gridOp}"/>
    </pattern>
    <filter id="m-glow" x="-60%" y="-60%" width="220%" height="220%">
      <feGaussianBlur stdDeviation="2.2" result="b"/>
      <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
    <clipPath id="mcardClip"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="16"/></clipPath>
    <clipPath id="m-stageClip"><rect x="0" y="0" width="404" height="248" rx="14"/></clipPath>
    <clipPath id="m-execClip"><rect x="74" y="208.5" width="234" height="7" rx="3.5"/></clipPath>
  </defs>

  <style>
    .scan { animation: mscan 5.2s ease-in-out infinite; }
    @keyframes mscan { 0% { transform: translateX(-180px); opacity: 0; } 14% { opacity: 1; } 86% { opacity: 1; } 100% { transform: translateX(480px); opacity: 0; } }
    ${COMPANION_CSS}
    ${REDUCED_MOTION_CSS}
  </style>

  <g clip-path="url(#mcardClip)">
    <rect width="${W}" height="${H}" fill="url(#mbg)"/>
    <rect width="${W}" height="${H}" fill="url(#mdots)"/>
    <rect x="0" y="0" width="180" height="2.5" fill="url(#mscan)" class="scan"/>
  </g>

  <rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="16" fill="none" stroke="${t.border}" stroke-width="1.2"/>
  ${cornerBrackets(W, H, t.arcane, 9, 12)}

  <!-- Top HUD bar -->
  <g font-family="${FONT_MONO}">
    <circle cx="28" cy="28" r="4" fill="${t.claude}" fill-opacity="0.9"/>
    <circle cx="42" cy="28" r="4" fill="${t.arcane}" fill-opacity="0.8"/>
    <circle cx="56" cy="28" r="4" fill="${t.emerald}" fill-opacity="0.85"/>
    <text x="72" y="31.5" fill="${t.inkMuted}" font-size="10" font-weight="600" letter-spacing="1.1">CNGVNG // BUILDER-OS</text>
    <rect x="304" y="16" width="134" height="22" rx="11" fill="${t.chipBg}" stroke="${t.chipStroke}"/>
    <circle cx="318" cy="27" r="3.4" fill="${t.emerald}" class="pulse"/>
    <text x="328" y="30.5" fill="${t.ink}" font-size="9.5" font-weight="700" letter-spacing="0.7">ONLINE · LIVE</text>
  </g>
  <line x1="22" y1="46" x2="${W - 22}" y2="46" stroke="${t.borderSoft}" stroke-width="1"/>

  <!-- Identity block -->
  <g font-family="${FONT_SANS}">
    <rect x="24" y="64" width="44" height="3.2" rx="1.6" fill="url(#m-accentBar)"/>
    <text x="78" y="69" fill="${t.claude}" font-family="${FONT_MONO}" font-size="10.2" font-weight="700" letter-spacing="1.3">AI SYSTEMS BUILDER · RESEARCH ENG</text>

    <text x="24" y="114" fill="${t.ink}" font-size="36" font-weight="800" letter-spacing="-1.1">Tuan-Cuong Vuong</text>
    <text x="24" y="138" fill="${t.arcane}" font-family="${FONT_MONO}" font-size="11.5" font-weight="600">@cngvng · Multi-Agent · 3D Medical VLMs</text>

    <text x="24" y="166" fill="${t.inkSoft}" font-size="13.5">Engineering end-to-end AI systems — from</text>
    <text x="24" y="186" fill="${t.inkSoft}" font-size="13.5">frontier research into reproducible stacks.</text>

    <g font-family="${FONT_MONO}" font-size="9.8">
      <rect x="24" y="206" width="198" height="28" rx="7" fill="${t.chipBg}" stroke="${t.chipStroke}"/>
      <circle cx="36" cy="220" r="2.8" fill="${t.claude}"/>
      <text x="45" y="223.5" fill="${t.ink}" font-weight="600">Research Eng · VNPT AI</text>

      <rect x="230" y="206" width="206" height="28" rx="7" fill="${t.chipBg}" stroke="${t.chipStroke}"/>
      <circle cx="242" cy="220" r="2.8" fill="${t.arcane}"/>
      <text x="251" y="223.5" fill="${t.ink}" font-weight="600">Research Asst · Phenikaa</text>
    </g>
  </g>

  <!-- Stacked Holographic AI Companion Stage -->
  <g transform="translate(28, 260)">
    ${renderCompanionStage(t, 'm')}
  </g>
</svg>
`;
}

/* =========================================================================
 * 2. EQUAL-WIDTH BESPOKE NAVIGATION DOCK PILLS (184 x 36)
 * ========================================================================= */
const NAV_PILLS = [
  {
    id: 'pill-portfolio',
    label: 'PORTFOLIO ↗',
    accentKey: 'claude',
    icon: (c) => `<path d="M22 11.5 L28 23.5 L16 23.5 Z" fill="none" stroke="${c}" stroke-width="1.6" stroke-linejoin="round"/><circle cx="22" cy="19.5" r="1.6" fill="${c}"/>`,
  },
  {
    id: 'pill-x',
    label: '@CNGVNGG',
    accentKey: 'arcane',
    icon: (c) => `<path d="M17.5 12.5 L26.5 23.5 M26.5 12.5 L17.5 23.5" stroke="${c}" stroke-width="1.8" stroke-linecap="round"/>`,
  },
  {
    id: 'pill-linkedin',
    label: 'LINKEDIN',
    accentKey: 'violet',
    icon: (c) => `<rect x="16.5" y="12" width="11" height="11" rx="2.2" fill="none" stroke="${c}" stroke-width="1.5"/><circle cx="19.7" cy="15.2" r="1" fill="${c}"/><path d="M19.7 17.3 V20.5 M22.3 20.5 V18.3 C22.3 17.1 24.5 17.1 24.5 18.3 V20.5" fill="none" stroke="${c}" stroke-width="1.4" stroke-linecap="round"/>`,
  },
  {
    id: 'pill-scholar',
    label: 'SCHOLAR',
    accentKey: 'emerald',
    icon: (c) => `<path d="M15.5 16.8 L22 13 L28.5 16.8 L22 20.6 Z" fill="none" stroke="${c}" stroke-width="1.5" stroke-linejoin="round"/><path d="M18.2 18.6 V21.8 C18.2 22.8 25.8 22.8 25.8 21.8 V18.6" fill="none" stroke="${c}" stroke-width="1.4" stroke-linecap="round"/>`,
  },
  {
    id: 'pill-email',
    label: 'CONTACT',
    accentKey: 'claude',
    icon: (c) => `<rect x="16" y="13" width="12" height="9.2" rx="1.8" fill="none" stroke="${c}" stroke-width="1.5"/><path d="M16.5 14 L22 18.2 L27.5 14" fill="none" stroke="${c}" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>`,
  },
];

function renderNavPill(pill, mode) {
  const t = THEMES[mode];
  const accent = t[pill.accentKey];
  const W = 184;
  const H = 36;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(pill.label)}">
  <defs>
    <linearGradient id="pbg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${t.panel}"/>
      <stop offset="100%" stop-color="${t.bg1}"/>
    </linearGradient>
  </defs>
  <rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="9" fill="url(#pbg)" stroke="${t.border}" stroke-width="1.15"/>
  <rect x="14" y="1" width="44" height="1.8" rx="0.9" fill="${accent}" fill-opacity="0.88"/>
  ${pill.icon(accent)}
  <text x="40" y="22" fill="${t.ink}" font-family="${FONT_MONO}" font-size="11.4" font-weight="700" letter-spacing="1">${esc(pill.label)}</text>
</svg>
`;
}

/* =========================================================================
 * 3. 3D HOLOGRAPHIC SYSTEMS & RESEARCH NEXUS (960 x 376)
 *    DOMAINS <-> 3D HOLOGRAPHIC CORE SPHERE <-> VERIFIED SHIPMENTS
 *    Synchronized 3-group animated signal waves (Interests <-> Programs <-> Papers)
 * ========================================================================= */
function renderNexus(mode) {
  const t = THEMES[mode];
  const W = 960;
  const H = 376;
  const isDark = mode === 'dark';

  // Mathematically projected 3D wireframe sphere centered at (480, 198), radius R=82
  const cx = 480;
  const cy = 198;
  const R = 80;

  const leftNodes = [
    {
      y: 78,
      cy: 112,
      code: 'D-01',
      title: 'Agentic & Multi-LLM',
      sub: 'Tool Use · MoA · Planning',
      accent: t.claude,
      cls: 'grp1',
    },
    {
      y: 164,
      cy: 198,
      code: 'D-02',
      title: 'Multimodal & KG Core',
      sub: 'Graph RAG · Temporal EHR',
      accent: t.arcane,
      cls: 'grp2',
    },
    {
      y: 250,
      cy: 284,
      code: 'D-03',
      title: '3D Medical & Vision AI',
      sub: 'Volumetric CT · Spine MRI',
      accent: t.violet,
      cls: 'grp3',
    },
  ];

  const rightNodes = [
    {
      y: 78,
      cy: 112,
      code: 'S-01',
      title: 'MoA-MDS · LLM-IDS',
      sub: 'NCA Q1 · Cluster Comp. Q1',
      accent: t.claude,
      cls: 'grp1',
    },
    {
      y: 164,
      cy: 198,
      code: 'S-02',
      title: 'HERMES · BERT-VBD',
      sub: 'CITA \'26 · 5★ NLP Pipeline',
      accent: t.arcane,
      cls: 'grp2',
    },
    {
      y: 250,
      cy: 284,
      code: 'S-03',
      title: 'MDEF-3D · GateSPINE',
      sub: 'IEEE ICDM \'26 · CSoNet \'26',
      accent: t.violet,
      cls: 'grp3',
    },
  ];

  // Sweeping 3D curved fiber arcs connecting Left -> 3D Sphere Surface -> Right
  const leftPaths = [
    `M272 112 C332 112, 356 156, ${cx - 64} ${cy - 34}`,
    `M272 198 C332 198, 356 198, ${cx - R} ${cy}`,
    `M272 284 C332 284, 356 240, ${cx - 64} ${cy + 34}`,
  ];
  const rightPaths = [
    `M${cx + 64} ${cy - 34} C604 156, 628 112, 688 112`,
    `M${cx + R} ${cy} C604 198, 628 198, 688 198`,
    `M${cx + 64} ${cy + 34} C604 240, 628 284, 688 284`,
  ];
  // Cross-domain synthesis threads (showing true multi-group interconnection!)
  const crossPaths = [
    `M272 112 C340 126, 364 176, ${cx - R} ${cy}`,
    `M272 284 C340 270, 364 220, ${cx - R} ${cy}`,
    `M${cx + R} ${cy} C596 176, 620 126, 688 112`,
    `M${cx + R} ${cy} C596 220, 620 270, 688 284`,
  ];

  const leftXml = leftNodes.map(n => `<g>
    <rect x="28" y="${n.y}" width="244" height="68" rx="11" fill="${t.panel}" stroke="${t.border}" stroke-width="1.2"/>
    <rect x="28" y="${n.y}" width="244" height="68" rx="11" fill="none" stroke="${n.accent}" stroke-width="1.75" class="${n.cls}"/>
    <rect x="40" y="${n.y + 12}" width="38" height="17" rx="4.5" fill="${n.accent}" fill-opacity="${isDark ? '0.18' : '0.13'}"/>
    <text x="59" y="${n.y + 23.8}" text-anchor="middle" fill="${n.accent}" font-family="${FONT_MONO}" font-size="9.5" font-weight="700">${n.code}</text>
    <text x="86" y="${n.y + 24.5}" fill="${t.ink}" font-family="${FONT_SANS}" font-size="13.5" font-weight="700">${esc(n.title)}</text>
    <text x="40" y="${n.y + 49}" fill="${t.inkSoft}" font-family="${FONT_MONO}" font-size="10.2">${esc(n.sub)}</text>
    <circle cx="272" cy="${n.cy}" r="3.8" fill="${t.panel}" stroke="${n.accent}" stroke-width="1.8"/>
  </g>`).join('\n  ');

  const rightXml = rightNodes.map(n => `<g>
    <rect x="688" y="${n.y}" width="244" height="68" rx="11" fill="${t.panel}" stroke="${t.border}" stroke-width="1.2"/>
    <rect x="688" y="${n.y}" width="244" height="68" rx="11" fill="none" stroke="${n.accent}" stroke-width="1.75" class="${n.cls}"/>
    <rect x="700" y="${n.y + 12}" width="38" height="17" rx="4.5" fill="${n.accent}" fill-opacity="${isDark ? '0.18' : '0.13'}"/>
    <text x="719" y="${n.y + 23.8}" text-anchor="middle" fill="${n.accent}" font-family="${FONT_MONO}" font-size="9.5" font-weight="700">${n.code}</text>
    <text x="746" y="${n.y + 24.5}" fill="${t.ink}" font-family="${FONT_SANS}" font-size="13.5" font-weight="700">${esc(n.title)}</text>
    <text x="700" y="${n.y + 49}" fill="${t.inkSoft}" font-family="${FONT_MONO}" font-size="10.2">${esc(n.sub)}</text>
    <circle cx="688" cy="${n.cy}" r="3.8" fill="${t.panel}" stroke="${n.accent}" stroke-width="1.8"/>
  </g>`).join('\n  ');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="nex-title nex-desc">
  <title id="nex-title">01 · 3D Systems &amp; Research Nexus — Domains ↔ Holographic AI Core ↔ Shipped Outputs</title>
  <desc id="nex-desc">Animated 3D holographic wireframe sphere linking focus domains (Agentic Multi-LLM, Multimodal KG, 3D Medical Vision) through the central AI architecture engine to verified peer-reviewed systems and open-source code.</desc>
  <defs>
    <linearGradient id="nbg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${t.bg0}"/>
      <stop offset="100%" stop-color="${t.bg1}"/>
    </linearGradient>
    <radialGradient id="sphereCore" cx="0.38" cy="0.34" r="0.65">
      <stop offset="0%" stop-color="${t.arcaneBright}" stop-opacity="${isDark ? '0.28' : '0.22'}"/>
      <stop offset="55%" stop-color="${t.violet}" stop-opacity="${isDark ? '0.14' : '0.10'}"/>
      <stop offset="100%" stop-color="${t.bg0}" stop-opacity="0.02"/>
    </radialGradient>
    <radialGradient id="sphereHalo" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0%" stop-color="${t.arcane}" stop-opacity="${isDark ? '0.22' : '0.14'}"/>
      <stop offset="65%" stop-color="${t.violet}" stop-opacity="${isDark ? '0.07' : '0.04'}"/>
      <stop offset="100%" stop-color="${t.bg0}" stop-opacity="0"/>
    </radialGradient>
    <pattern id="ndots" width="24" height="24" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="0.95" fill="${t.grid}" fill-opacity="${t.gridOp}"/>
    </pattern>
    <filter id="nglow" x="-60%" y="-60%" width="220%" height="220%">
      <feGaussianBlur stdDeviation="2.6" result="b"/>
      <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
    <clipPath id="nclip"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="16"/></clipPath>
  </defs>

  <style>
    .grp1 { animation: g1 9s ease-in-out infinite; }
    .grp2 { animation: g2 9s ease-in-out infinite; }
    .grp3 { animation: g3 9s ease-in-out infinite; }
    .wire1 { animation: w1 9s ease-in-out infinite; }
    .wire2 { animation: w2 9s ease-in-out infinite; }
    .wire3 { animation: w3 9s ease-in-out infinite; }
    .spinSlow { transform-origin: ${cx}px ${cy}px; animation: spin 26s linear infinite; }
    .spinRev { transform-origin: ${cx}px ${cy}px; animation: spinRev 20s linear infinite; }
    .coreBeat { transform-origin: ${cx}px ${cy}px; animation: beat 3s ease-in-out infinite; }
    .dashRun { stroke-dasharray: 5 5; animation: dashRun 2.2s linear infinite; }

    @keyframes g1 { 0%,100% { stroke-opacity: 0.16; } 6%,28% { stroke-opacity: 0.96; } 36% { stroke-opacity: 0.16; } }
    @keyframes g2 { 0%,30%,100% { stroke-opacity: 0.16; } 39%,61% { stroke-opacity: 0.96; } 69% { stroke-opacity: 0.16; } }
    @keyframes g3 { 0%,63%,100% { stroke-opacity: 0.16; } 72%,94% { stroke-opacity: 0.96; } 99% { stroke-opacity: 0.16; } }
    @keyframes w1 { 0%,100% { stroke-opacity: 0.22; } 6%,28% { stroke-opacity: 0.95; } 36% { stroke-opacity: 0.22; } }
    @keyframes w2 { 0%,30%,100% { stroke-opacity: 0.22; } 39%,61% { stroke-opacity: 0.95; } 69% { stroke-opacity: 0.22; } }
    @keyframes w3 { 0%,63%,100% { stroke-opacity: 0.22; } 72%,94% { stroke-opacity: 0.95; } 99% { stroke-opacity: 0.22; } }
    @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
    @keyframes spinRev { from { transform: rotate(360deg); } to { transform: rotate(0deg); } }
    @keyframes beat { 0%,100% { transform: scale(1); opacity: 0.92; } 50% { transform: scale(1.08); opacity: 1; } }
    @keyframes dashRun { from { stroke-dashoffset: 0; } to { stroke-dashoffset: 20; } }
    ${REDUCED_MOTION_CSS}
  </style>

  <g clip-path="url(#nclip)">
    <rect width="${W}" height="${H}" fill="url(#nbg)"/>
    <rect width="${W}" height="${H}" fill="url(#ndots)"/>

    <!-- Subtle 3D perspective holographic floor grid under the sphere -->
    <g stroke="${t.arcane}" stroke-opacity="${isDark ? '0.09' : '0.08'}" stroke-width="1">
      <ellipse cx="${cx}" cy="316" rx="146" ry="22" fill="none"/>
      <ellipse cx="${cx}" cy="316" rx="92" ry="13" fill="none" stroke-dasharray="4 4"/>
      <ellipse cx="${cx}" cy="316" rx="44" ry="6" fill="${t.arcane}" fill-opacity="0.12" stroke="none"/>
    </g>
  </g>

  <rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="16" fill="none" stroke="${t.border}" stroke-width="1.2"/>
  ${cornerBrackets(W, H, t.arcane, 9, 12)}

  <!-- Top Integrated Section Bar -->
  <g font-family="${FONT_MONO}">
    <text x="28" y="33" fill="${t.arcane}" font-size="11.2" font-weight="700" letter-spacing="1.6">[ 01 // 3D SYSTEMS &amp; RESEARCH NEXUS ]</text>
    <text x="${W - 28}" y="33" text-anchor="end" fill="${t.inkMuted}" font-size="10" font-weight="600" letter-spacing="0.8">DOMAINS ↔ 3D AI CORE ↔ VERIFIED SHIPMENTS</text>
    <line x1="28" y1="46" x2="${W - 28}" y2="46" stroke="${t.borderSoft}" stroke-width="1"/>

    <!-- Column Micro-Labels -->
    <text x="28" y="66" fill="${t.inkMuted}" font-size="9.2" font-weight="700" letter-spacing="1.2">01 · FOCUS DOMAINS</text>
    <text x="${cx}" y="66" text-anchor="middle" fill="${t.arcane}" font-size="9.2" font-weight="700" letter-spacing="1.2">02 · 3D HOLOGRAPHIC CORE</text>
    <text x="${W - 28}" y="66" text-anchor="end" fill="${t.inkMuted}" font-size="9.2" font-weight="700" letter-spacing="1.2">03 · SHIPPED SYSTEMS</text>
  </g>

  <!-- Subtle cross-domain synthesis mesh -->
  <g fill="none" stroke="${t.border}" stroke-width="1" stroke-dasharray="3 4" stroke-opacity="0.65">
    ${crossPaths.map(d => `<path d="${d}"/>`).join('\n    ')}
  </g>

  <!-- Primary Group-Linked 3D Curved Fiber Arcs -->
  <g fill="none" stroke-width="2">
    <path d="${leftPaths[0]}" stroke="${t.claude}" class="wire1"/>
    <path d="${rightPaths[0]}" stroke="${t.claude}" class="wire1"/>
    <path d="${leftPaths[1]}" stroke="${t.arcane}" class="wire2"/>
    <path d="${rightPaths[1]}" stroke="${t.arcane}" class="wire2"/>
    <path d="${leftPaths[2]}" stroke="${t.violet}" class="wire3"/>
    <path d="${rightPaths[2]}" stroke="${t.violet}" class="wire3"/>
  </g>

  <!-- ================================================================== -->
  <!-- CENTER: 3D WIREFRAME HOLOGRAPHIC GLOBE & SPATIAL AI ENGINE CORE    -->
  <!-- ================================================================== -->
  <g>
    <!-- Ambient 3D Halo -->
    <circle cx="${cx}" cy="${cy}" r="112" fill="url(#sphereHalo)"/>

    <!-- Outer tilted 3D orbital gyro tracks -->
    <g class="spinSlow">
      <ellipse cx="${cx}" cy="${cy}" rx="108" ry="34" fill="none" stroke="${t.arcane}" stroke-opacity="0.34" stroke-width="1.15" stroke-dasharray="6 6" transform="rotate(-22 ${cx} ${cy})"/>
    </g>
    <g class="spinRev">
      <ellipse cx="${cx}" cy="${cy}" rx="100" ry="28" fill="none" stroke="${t.violet}" stroke-opacity="0.3" stroke-width="1.1" transform="rotate(24 ${cx} ${cy})"/>
    </g>

    <!-- 3D Sphere Body -->
    <circle cx="${cx}" cy="${cy}" r="${R}" fill="url(#sphereCore)" stroke="${t.arcane}" stroke-opacity="0.58" stroke-width="1.4"/>

    <!-- 3D Latitude Parallels (Equatorial + Northern/Southern Rings) -->
    <g fill="none" stroke="${t.arcane}" stroke-opacity="${isDark ? '0.32' : '0.28'}" stroke-width="1">
      <ellipse cx="${cx}" cy="${cy}" rx="${R}" ry="22"/>
      <ellipse cx="${cx}" cy="${cy - 34}" rx="72" ry="15"/>
      <ellipse cx="${cx}" cy="${cy + 34}" rx="72" ry="15"/>
      <ellipse cx="${cx}" cy="${cy - 60}" rx="52" ry="9"/>
      <ellipse cx="${cx}" cy="${cy + 60}" rx="52" ry="9"/>
    </g>

    <!-- 3D Longitude Meridians (Animated subtle phase shimmer simulating 3D rotation) -->
    <g fill="none" stroke="${t.violet}" stroke-opacity="${isDark ? '0.38' : '0.32'}" stroke-width="1.05">
      <ellipse cx="${cx}" cy="${cy}" rx="20" ry="${R}">
        <animate attributeName="rx" values="14;46;74;46;14" dur="11s" repeatCount="indefinite"/>
      </ellipse>
      <ellipse cx="${cx}" cy="${cy}" rx="52" ry="${R}">
        <animate attributeName="rx" values="52;78;28;10;52" dur="11s" repeatCount="indefinite"/>
      </ellipse>
      <ellipse cx="${cx}" cy="${cy}" rx="74" ry="${R}" stroke-opacity="0.22"/>
    </g>

    <!-- 3D Spatial Great-Circle Signal Arcs across Sphere Surface -->
    <path d="M${cx - 62} ${cy - 32} Q${cx} ${cy - 68} ${cx + 62} ${cy - 32}" fill="none" stroke="${t.claude}" stroke-width="1.4" stroke-opacity="0.7" class="dashRun"/>
    <path d="M${cx - 78} ${cy} Q${cx} ${cy - 22} ${cx + 78} ${cy}" fill="none" stroke="${t.arcaneBright}" stroke-width="1.6" stroke-opacity="0.8" class="dashRun"/>
    <path d="M${cx - 62} ${cy + 32} Q${cx} ${cy + 68} ${cx + 62} ${cy + 32}" fill="none" stroke="${t.violet}" stroke-width="1.4" stroke-opacity="0.7" class="dashRun"/>

    <!-- Spatial Node Beacons pinned onto the 3D Sphere surface -->
    <circle cx="${cx - 42}" cy="${cy - 36}" r="3.6" fill="${t.claude}" filter="url(#nglow)"/>
    <circle cx="${cx + 46}" cy="${cy - 26}" r="3.4" fill="${t.emerald}" filter="url(#nglow)"/>
    <circle cx="${cx - 32}" cy="${cy + 40}" r="3.5" fill="${t.violet}" filter="url(#nglow)"/>
    <circle cx="${cx + 38}" cy="${cy + 36}" r="3.6" fill="${t.arcaneBright}" filter="url(#nglow)"/>

    <!-- Central Holographic Nucleus -->
    <g class="coreBeat">
      <circle cx="${cx}" cy="${cy}" r="18" fill="${t.termBg}" fill-opacity="0.88" stroke="${t.arcaneBright}" stroke-width="1.5"/>
      <text x="${cx}" y="${cy + 3.5}" text-anchor="middle" fill="#F1F5F9" font-family="${FONT_MONO}" font-size="9.5" font-weight="700" letter-spacing="0.8">AI</text>
    </g>

    <!-- 3D Orbiting Satellite Photons -->
    <circle r="3.6" fill="${t.arcaneBright}" filter="url(#nglow)">
      <animateMotion dur="5.8s" repeatCount="indefinite" path="M ${cx - 100} ${cy + 38} A 108 34 -22 1 1 ${cx + 100} ${cy - 38} A 108 34 -22 1 1 ${cx - 100} ${cy + 38}"/>
    </circle>
    <circle r="3.2" fill="${t.claude}" filter="url(#nglow)">
      <animateMotion dur="4.9s" begin="1.5s" repeatCount="indefinite" path="M ${cx + 92} ${cy + 38} A 100 28 24 1 0 ${cx - 92} ${cy - 38} A 100 28 24 1 0 ${cx + 92} ${cy + 38}"/>
    </circle>
  </g>

  <!-- Synchronized Group-to-Group Travelling Photon Packets -->
  <!-- Group 1: Agentic (Coral) -->
  <circle r="4.2" fill="${t.claude}" filter="url(#nglow)">
    <animateMotion dur="3s" begin="0s" repeatCount="indefinite" path="${leftPaths[0]}"/>
    <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.12;0.88;1" dur="3s" begin="0s" repeatCount="indefinite"/>
  </circle>
  <circle r="4.2" fill="${t.claude}" filter="url(#nglow)">
    <animateMotion dur="3s" begin="1.1s" repeatCount="indefinite" path="${rightPaths[0]}"/>
    <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.12;0.88;1" dur="3s" begin="1.1s" repeatCount="indefinite"/>
  </circle>

  <!-- Group 2: Multimodal & KG (Cyan) -->
  <circle r="4.2" fill="${t.arcaneBright}" filter="url(#nglow)">
    <animateMotion dur="3s" begin="3s" repeatCount="indefinite" path="${leftPaths[1]}"/>
    <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.12;0.88;1" dur="3s" begin="3s" repeatCount="indefinite"/>
  </circle>
  <circle r="4.2" fill="${t.arcaneBright}" filter="url(#nglow)">
    <animateMotion dur="3s" begin="4.1s" repeatCount="indefinite" path="${rightPaths[1]}"/>
    <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.12;0.88;1" dur="3s" begin="4.1s" repeatCount="indefinite"/>
  </circle>

  <!-- Group 3: 3D Medical Vision (Violet) -->
  <circle r="4.2" fill="${t.violet}" filter="url(#nglow)">
    <animateMotion dur="3s" begin="6s" repeatCount="indefinite" path="${leftPaths[2]}"/>
    <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.12;0.88;1" dur="3s" begin="6s" repeatCount="indefinite"/>
  </circle>
  <circle r="4.2" fill="${t.violet}" filter="url(#nglow)">
    <animateMotion dur="3s" begin="7.1s" repeatCount="indefinite" path="${rightPaths[2]}"/>
    <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.12;0.88;1" dur="3s" begin="7.1s" repeatCount="indefinite"/>
  </circle>

  <!-- Left & Right Linked Cards -->
  ${leftXml}
  ${rightXml}

  <!-- Bottom Interactive Portfolio Hint Bar -->
  <line x1="28" y1="340" x2="${W - 28}" y2="340" stroke="${t.borderSoft}" stroke-width="1"/>
  <g font-family="${FONT_MONO}" font-size="9.4">
    <circle cx="34" cy="357" r="3" fill="${t.claude}"/>
    <text x="44" y="360.5" fill="${t.inkMuted}">AGENTIC</text>
    <circle cx="110" cy="357" r="3" fill="${t.arcane}"/>
    <text x="120" y="360.5" fill="${t.inkMuted}">MULTIMODAL &amp; KG</text>
    <circle cx="238" cy="357" r="3" fill="${t.violet}"/>
    <text x="248" y="360.5" fill="${t.inkMuted}">3D VISION</text>
    <text x="${W - 28}" y="360.5" text-anchor="end" fill="${t.arcane}" font-weight="700">CLICK TO EXPLORE INTERACTIVE RESEARCH MAP AT CNGVNG.GITHUB.IO ↗</text>
  </g>
</svg>
`;
}

/* =========================================================================
 * 3B. MOBILE 3D SYSTEMS & RESEARCH NEXUS (460 x 548)
 * ========================================================================= */
function renderNexusMobile(mode) {
  const t = THEMES[mode];
  const W = 460;
  const H = 548;
  const isDark = mode === 'dark';
  const cx = 230;
  const cy = 128;

  const groups = [
    {
      y: 222,
      code: 'G-01',
      domain: 'Agentic & Multi-LLM',
      output: 'MoA-MDS (NCA Q1) · LLM-IDS (Cluster Q1)',
      accent: t.claude,
      cls: 'grp1',
    },
    {
      y: 324,
      code: 'G-02',
      domain: 'Multimodal & KG Reasoning',
      output: 'HERMES-EHR (CITA \'26) · BERT-VBD (5★ NLP)',
      accent: t.arcane,
      cls: 'grp2',
    },
    {
      y: 426,
      code: 'G-03',
      domain: '3D Medical & Vision AI',
      output: 'MDEF-3D (IEEE ICDM \'26) · GateSPINE (CSoNet)',
      accent: t.violet,
      cls: 'grp3',
    },
  ];

  const rows = groups.map(g => `<g>
    <rect x="24" y="${g.y}" width="412" height="84" rx="12" fill="${t.panel}" stroke="${t.border}" stroke-width="1.2"/>
    <rect x="24" y="${g.y}" width="412" height="84" rx="12" fill="none" stroke="${g.accent}" stroke-width="1.6" class="${g.cls}"/>
    <rect x="38" y="${g.y + 14}" width="38" height="17" rx="4.5" fill="${g.accent}" fill-opacity="${isDark ? '0.18' : '0.13'}"/>
    <text x="57" y="${g.y + 25.8}" text-anchor="middle" fill="${g.accent}" font-family="${FONT_MONO}" font-size="9.5" font-weight="700">${g.code}</text>
    <text x="86" y="${g.y + 27}" fill="${t.ink}" font-family="${FONT_SANS}" font-size="14" font-weight="700">${esc(g.domain)}</text>
    <line x1="38" y1="${g.y + 42}" x2="422" y2="${g.y + 42}" stroke="${t.borderSoft}" stroke-width="1"/>
    <text x="38" y="${g.y + 64}" fill="${g.accent}" font-family="${FONT_MONO}" font-size="10.2" font-weight="600">↳ ${esc(g.output)}</text>
  </g>`).join('\n  ');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="nexm-title nexm-desc">
  <title id="nexm-title">01 · 3D Systems &amp; Research Nexus (Mobile)</title>
  <desc id="nexm-desc">3D holographic AI core linking focus domains to verified research systems and open-source builds.</desc>
  <defs>
    <linearGradient id="nmbg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${t.bg0}"/>
      <stop offset="100%" stop-color="${t.bg1}"/>
    </linearGradient>
    <radialGradient id="nmsphere" cx="0.38" cy="0.34" r="0.65">
      <stop offset="0%" stop-color="${t.arcaneBright}" stop-opacity="0.28"/>
      <stop offset="60%" stop-color="${t.violet}" stop-opacity="0.14"/>
      <stop offset="100%" stop-color="${t.bg0}" stop-opacity="0.02"/>
    </radialGradient>
    <pattern id="nmdots" width="24" height="24" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="0.95" fill="${t.grid}" fill-opacity="${t.gridOp}"/>
    </pattern>
    <clipPath id="nmclip"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="16"/></clipPath>
  </defs>
  <style>
    .grp1 { animation: g1 9s ease-in-out infinite; }
    .grp2 { animation: g2 9s ease-in-out infinite; }
    .grp3 { animation: g3 9s ease-in-out infinite; }
    @keyframes g1 { 0%,100% { stroke-opacity: 0.16; } 6%,28% { stroke-opacity: 0.95; } 36% { stroke-opacity: 0.16; } }
    @keyframes g2 { 0%,30%,100% { stroke-opacity: 0.16; } 39%,61% { stroke-opacity: 0.95; } 69% { stroke-opacity: 0.16; } }
    @keyframes g3 { 0%,63%,100% { stroke-opacity: 0.16; } 72%,94% { stroke-opacity: 0.95; } 99% { stroke-opacity: 0.16; } }${REDUCED_MOTION_CSS}
  </style>

  <g clip-path="url(#nmclip)">
    <rect width="${W}" height="${H}" fill="url(#nmbg)"/>
    <rect width="${W}" height="${H}" fill="url(#nmdots)"/>
  </g>
  <rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="16" fill="none" stroke="${t.border}" stroke-width="1.2"/>
  ${cornerBrackets(W, H, t.arcane, 9, 11)}

  <text x="24" y="32" fill="${t.arcane}" font-family="${FONT_MONO}" font-size="10.6" font-weight="700" letter-spacing="1.4">[ 01 // 3D SYSTEMS &amp; RESEARCH NEXUS ]</text>

  <!-- Compact 3D Holographic Sphere on top -->
  <g>
    <ellipse cx="${cx}" cy="${cy}" rx="86" ry="26" fill="none" stroke="${t.arcane}" stroke-opacity="0.34" stroke-width="1.1" stroke-dasharray="5 5" transform="rotate(-18 ${cx} ${cy})"/>
    <ellipse cx="${cx}" cy="${cy}" rx="78" ry="22" fill="none" stroke="${t.violet}" stroke-opacity="0.3" stroke-width="1" transform="rotate(20 ${cx} ${cy})"/>
    <circle cx="${cx}" cy="${cy}" r="58" fill="url(#nmsphere)" stroke="${t.arcane}" stroke-opacity="0.58" stroke-width="1.3"/>
    <ellipse cx="${cx}" cy="${cy}" rx="58" ry="16" fill="none" stroke="${t.arcane}" stroke-opacity="0.32" stroke-width="1"/>
    <ellipse cx="${cx}" cy="${cy - 26}" rx="50" ry="10" fill="none" stroke="${t.arcane}" stroke-opacity="0.25" stroke-width="1"/>
    <ellipse cx="${cx}" cy="${cy + 26}" rx="50" ry="10" fill="none" stroke="${t.arcane}" stroke-opacity="0.25" stroke-width="1"/>
    <ellipse cx="${cx}" cy="${cy}" rx="20" ry="58" fill="none" stroke="${t.violet}" stroke-opacity="0.36" stroke-width="1">
      <animate attributeName="rx" values="12;42;56;32;12" dur="10s" repeatCount="indefinite"/>
    </ellipse>
    <circle cx="${cx}" cy="${cy}" r="14" fill="${t.termBg}" stroke="${t.arcaneBright}" stroke-width="1.3"/>
    <text x="${cx}" y="${cy + 3.2}" text-anchor="middle" fill="#F1F5F9" font-family="${FONT_MONO}" font-size="8.8" font-weight="700">AI</text>
    <circle r="3.2" fill="${t.arcaneBright}">
      <animateMotion dur="5.2s" repeatCount="indefinite" path="M ${cx - 80} ${cy + 26} A 86 26 -18 1 1 ${cx + 80} ${cy - 26} A 86 26 -18 1 1 ${cx - 80} ${cy + 26}"/>
    </circle>
  </g>

  <!-- Vertical bus line connecting 3D Core to the 3 domain groups -->
  <line x1="${cx}" y1="186" x2="${cx}" y2="222" stroke="${t.arcane}" stroke-width="1.6" stroke-dasharray="4 4"/>
  <circle cx="${cx}" r="3.5" fill="${t.arcaneBright}">
    <animate attributeName="cy" values="188;220" dur="1.9s" repeatCount="indefinite"/>
    <animate attributeName="opacity" values="0;1;1;0" dur="1.9s" repeatCount="indefinite"/>
  </circle>

  ${rows}

  <text x="${cx}" y="532" text-anchor="middle" fill="${t.arcane}" font-family="${FONT_MONO}" font-size="9.4" font-weight="700">TAP TO OPEN INTERACTIVE RESEARCH MAP ↗</text>
</svg>
`;
}

/* =========================================================================
 * 4. FUTURISTIC CORE STACK & ENGINEERING PLAYBOOK HUD (960 x 296 / 460 x 552)
 *    Replaces raw Markdown table inside <details> with matching 960px HUD!
 * ========================================================================= */
const STACK_LAYERS = [
  {
    num: 'L1',
    title: 'AGENTIC & LLM SYSTEMS',
    accentKey: 'claude',
    items: ['Multi-Agent Orchestration', 'Mixture-of-Agents', 'Tool Use & MCP', 'Graph-Guided RAG', 'Eval Harnesses'],
  },
  {
    num: 'L2',
    title: 'MODELS & 3D VISION',
    accentKey: 'arcane',
    items: ['PyTorch', 'Foundation Models', '3D CT / MRI VLMs', 'Multimodal & Temporal', 'Knowledge Graphs'],
  },
  {
    num: 'L3',
    title: 'SERVING & INFRA',
    accentKey: 'violet',
    items: ['Self-Hosted LLM (vLLM)', 'FastAPI', 'Docker', 'Linux', 'uv · Automated CI'],
  },
  {
    num: 'L4',
    title: 'WEB & INTERACTIVE',
    accentKey: 'emerald',
    items: ['Python', 'TypeScript · Node.js', 'Astro · React', 'Rive · Tailwind', 'SQL · Shell'],
  },
];

function renderStack(mode, mobile = false) {
  const t = THEMES[mode];
  const isDark = mode === 'dark';
  const W = mobile ? 460 : 960;
  const H = mobile ? 600 : 338;

  const cards = STACK_LAYERS.map((layer, idx) => {
    const accent = t[layer.accentKey];
    const col = mobile ? 0 : idx % 2;
    const row = mobile ? idx : Math.floor(idx / 2);
    const x = mobile ? 24 : 28 + col * 462;
    const y = mobile ? 54 + row * 112 : 54 + row * 112;
    const cw = mobile ? 412 : 442;
    const ch = 100;

    let cx = x + 14;
    let cy = y + 46;
    const chips = layer.items.map((item) => {
      const tw = Math.round(item.length * 6.2 + 16);
      if (cx + tw > x + cw - 10) {
        cx = x + 14;
        cy += 24;
      }
      const el = `<rect x="${cx}" y="${cy}" width="${tw}" height="20" rx="5" fill="${t.chipBg}" stroke="${t.chipStroke}" stroke-width="0.85"/>
      <text x="${cx + tw / 2}" y="${cy + 13.4}" text-anchor="middle" fill="${t.ink}" font-family="${FONT_MONO}" font-size="9.4" font-weight="600">${esc(item)}</text>`;
      cx += tw + 6;
      return el;
    }).join('\n      ');

    return `<g>
      <rect x="${x}" y="${y}" width="${cw}" height="${ch}" rx="11" fill="${t.panel}" stroke="${t.border}" stroke-width="1.15"/>
      <rect x="${x + 12}" y="${y + 1}" width="84" height="2" rx="1" fill="${accent}" fill-opacity="0.85"/>
      <rect x="${x + 14}" y="${y + 14}" width="26" height="17" rx="4.5" fill="${accent}" fill-opacity="${isDark ? '0.18' : '0.13'}"/>
      <text x="${x + 27}" y="${y + 25.8}" text-anchor="middle" fill="${accent}" font-family="${FONT_MONO}" font-size="9.4" font-weight="700">${layer.num}</text>
      <text x="${x + 48}" y="${y + 26.2}" fill="${t.ink}" font-family="${FONT_MONO}" font-size="11" font-weight="700" letter-spacing="0.6">${esc(layer.title)}</text>
      ${chips}
    </g>`;
  }).join('\n  ');

  const principlesY = mobile ? 510 : 282;
  const principlesXml = mobile
    ? `<rect x="24" y="${principlesY}" width="412" height="66" rx="10" fill="${t.panelAlt}" stroke="${t.border}"/>
      <text x="38" y="${principlesY + 21}" fill="${t.claude}" font-family="${FONT_MONO}" font-size="9.2" font-weight="700">01 SYSTEMS OVER DEMOS · TYPED &amp; LOCKED (uv)</text>
      <text x="38" y="${principlesY + 39}" fill="${t.arcane}" font-family="${FONT_MONO}" font-size="9.2" font-weight="700">02 EVIDENCE-GROUNDED AGENTS · GRAPH + 3D</text>
      <text x="38" y="${principlesY + 57}" fill="${t.emerald}" font-family="${FONT_MONO}" font-size="9.2" font-weight="700">03 SHIP DAILY · AUTO-SYNCED LIVE TELEMETRY</text>`
    : `<rect x="28" y="${principlesY}" width="904" height="36" rx="10" fill="${t.panelAlt}" stroke="${t.border}"/>
      <circle cx="46" cy="${principlesY + 18}" r="3" fill="${t.claude}"/>
      <text x="56" y="${principlesY + 21.5}" fill="${t.ink}" font-family="${FONT_MONO}" font-size="9.8" font-weight="600">SYSTEMS OVER DEMOS <tspan fill="${t.inkMuted}">(typed · uv CI)</tspan></text>
      <circle cx="348" cy="${principlesY + 18}" r="3" fill="${t.arcane}"/>
      <text x="358" y="${principlesY + 21.5}" fill="${t.ink}" font-family="${FONT_MONO}" font-size="9.8" font-weight="600">EVIDENCE-GROUNDED <tspan fill="${t.inkMuted}">(KG + 3D alignment)</tspan></text>
      <circle cx="672" cy="${principlesY + 18}" r="3" fill="${t.emerald}"/>
      <text x="682" y="${principlesY + 21.5}" fill="${t.ink}" font-family="${FONT_MONO}" font-size="9.8" font-weight="600">SHIP DAILY <tspan fill="${t.inkMuted}">(live API telemetry)</tspan></text>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="stk-t stk-d">
  <title id="stk-t">Core Engineering Stack &amp; Builder Principles</title>
  <desc id="stk-d">Four-layer AI engineering stack covering Agentic Systems, 3D Vision Models, Self-Hosted Serving Infrastructure, and Interactive Web Tooling.</desc>
  <defs>
    <linearGradient id="sbg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${t.bg0}"/>
      <stop offset="100%" stop-color="${t.bg1}"/>
    </linearGradient>
    <pattern id="sdots" width="24" height="24" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="0.95" fill="${t.grid}" fill-opacity="${t.gridOp}"/>
    </pattern>
    <clipPath id="sclip"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="16"/></clipPath>
  </defs>
  <g clip-path="url(#sclip)">
    <rect width="${W}" height="${H}" fill="url(#sbg)"/>
    <rect width="${W}" height="${H}" fill="url(#sdots)"/>
  </g>
  <rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="16" fill="none" stroke="${t.border}" stroke-width="1.2"/>
  ${cornerBrackets(W, H, t.arcane, 9, 11)}

  <g font-family="${FONT_MONO}">
    <text x="${mobile ? 24 : 28}" y="32" fill="${t.arcane}" font-size="${mobile ? '10' : '11'}" font-weight="700" letter-spacing="1.5">[ ARSENAL // CORE STACK &amp; PLAYBOOK ]</text>
    ${mobile ? '' : `<text x="${W - 28}" y="32" text-anchor="end" fill="${t.inkMuted}" font-size="9.8" font-weight="600">END-TO-END AI SYSTEMS ARCHITECTURE</text>`}
  </g>

  ${cards}
  ${principlesXml}
</svg>
`;
}

/* =========================================================================
 * 5. FUTURISTIC PORTAL FOOTER BANNER (960 x 78 Desktop / 460 x 92 Mobile)
 * ========================================================================= */
function renderFooter(mode, mobile = false) {
  const t = THEMES[mode];
  const W = mobile ? 460 : 960;
  const H = mobile ? 92 : 76;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Explore Full Research Portfolio and Publications at cngvng.github.io">
  <defs>
    <linearGradient id="ftbg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${t.bg0}"/>
      <stop offset="100%" stop-color="${t.bg1}"/>
    </linearGradient>
    <linearGradient id="ftbeam" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${t.claude}" stop-opacity="0"/>
      <stop offset="45%" stop-color="${t.arcaneBright}" stop-opacity="0.9"/>
      <stop offset="100%" stop-color="${t.violet}" stop-opacity="0"/>
    </linearGradient>
    <clipPath id="ftclip"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="14"/></clipPath>
  </defs>
  <style>
    .ftsweep { animation: ftsweep 5.6s ease-in-out infinite; }
    .pulse { animation: pulse 2.2s ease-in-out infinite; }
    @keyframes ftsweep { 0% { transform: translateX(-240px); } 100% { transform: translateX(${W + 240}px); } }
    @keyframes pulse { 0%,100% { opacity: 1; } 50% { opacity: 0.3; } }${REDUCED_MOTION_CSS}
  </style>

  <g clip-path="url(#ftclip)">
    <rect width="${W}" height="${H}" fill="url(#ftbg)"/>
    <rect x="0" y="0" width="220" height="2" fill="url(#ftbeam)" class="ftsweep"/>
  </g>
  <rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="14" fill="none" stroke="${t.border}" stroke-width="1.2"/>
  ${cornerBrackets(W, H, t.claude, 8, 9)}

  ${mobile ? `
  <circle cx="26" cy="28" r="3.4" fill="${t.emerald}" class="pulse"/>
  <text x="38" y="32" fill="${t.ink}" font-family="${FONT_SANS}" font-size="14" font-weight="700">Explore Full Research Portfolio &amp; 3D Demos</text>
  <text x="38" y="52" fill="${t.inkSoft}" font-family="${FONT_MONO}" font-size="10">Papers · Interactive 3D Visualizers · Visitor Globe</text>
  <rect x="24" y="61" width="412" height="22" rx="6" fill="${t.chipBg}" stroke="${t.chipStroke}"/>
  <text x="230" y="75.5" text-anchor="middle" fill="${t.arcane}" font-family="${FONT_MONO}" font-size="10.2" font-weight="700">❯ OPEN CNGVNG.GITHUB.IO ↗</text>
  ` : `
  <circle cx="34" cy="38" r="4" fill="${t.emerald}" class="pulse"/>
  <text x="50" y="34" fill="${t.ink}" font-family="${FONT_SANS}" font-size="16" font-weight="700">Explore Full Research Portfolio, Papers &amp; Interactive 3D Demos</text>
  <text x="50" y="54" fill="${t.inkSoft}" font-family="${FONT_MONO}" font-size="10.6">Agentic Multi-Source Reasoning · 3D CT/MRI Visualizers · Interactive Research Map &amp; 3D Visitor Globe</text>

  <rect x="708" y="21" width="224" height="34" rx="9" fill="${t.chipBg}" stroke="${t.arcane}" stroke-opacity="0.65" stroke-width="1.2"/>
  <text x="820" y="42" text-anchor="middle" fill="${t.arcane}" font-family="${FONT_MONO}" font-size="11.2" font-weight="700" letter-spacing="0.8">❯ CNGVNG.GITHUB.IO ↗</text>
  `}
</svg>
`;
}

/* =========================================================================
 * 6. ANIMATED SIGNAL FLOW DIVIDER (960 x 14)
 * ========================================================================= */
function renderDivider(mode) {
  const t = THEMES[mode];
  const W = 960;
  const H = 14;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="presentation">
  <defs>
    <linearGradient id="dline" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${t.border}" stop-opacity="0"/>
      <stop offset="15%" stop-color="${t.border}" stop-opacity="1"/>
      <stop offset="85%" stop-color="${t.border}" stop-opacity="1"/>
      <stop offset="100%" stop-color="${t.border}" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="dpulse" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${t.claude}" stop-opacity="0"/>
      <stop offset="40%" stop-color="${t.claude}" stop-opacity="0.92"/>
      <stop offset="68%" stop-color="${t.arcaneBright}" stop-opacity="0.95"/>
      <stop offset="100%" stop-color="${t.arcaneBright}" stop-opacity="0"/>
    </linearGradient>
    <clipPath id="dclip"><rect x="0" y="0" width="${W}" height="${H}"/></clipPath>
  </defs>
  <style>
    .beam { animation: sweep 5.2s ease-in-out infinite; }
    @keyframes sweep { 0% { transform: translateX(-220px); } 100% { transform: translateX(980px); } }${REDUCED_MOTION_CSS}
  </style>
  <g clip-path="url(#dclip)">
    <rect x="0" y="6.5" width="${W}" height="1" fill="url(#dline)"/>
    <rect x="0" y="5.5" width="210" height="3" rx="1.5" fill="url(#dpulse)" class="beam"/>
  </g>
</svg>
`;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  await mkdir(assetsDir, { recursive: true });
  const files = {};
  for (const mode of ['dark', 'light']) {
    files[`hero-${mode}.svg`] = renderHero(mode);
    files[`hero-mobile-${mode}.svg`] = renderHeroMobile(mode);
    files[`nexus-${mode}.svg`] = renderNexus(mode);
    files[`nexus-mobile-${mode}.svg`] = renderNexusMobile(mode);
    files[`stack-${mode}.svg`] = renderStack(mode, false);
    files[`stack-mobile-${mode}.svg`] = renderStack(mode, true);
    files[`footer-${mode}.svg`] = renderFooter(mode, false);
    files[`footer-mobile-${mode}.svg`] = renderFooter(mode, true);
    files[`divider-${mode}.svg`] = renderDivider(mode);
    for (const pill of NAV_PILLS) {
      files[`${pill.id}-${mode}.svg`] = renderNavPill(pill, mode);
    }
  }

  for (const [name, content] of Object.entries(files)) {
    await writeFile(resolve(assetsDir, name), content, 'utf8');
  }
  console.log(`Generated ${Object.keys(files).length} core Builder profile SVGs in assets/.`);
}
