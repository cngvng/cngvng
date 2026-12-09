import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { mkdir, readdir, readFile, unlink, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { THEMES, esc, cornerBrackets, REDUCED_MOTION_CSS } from './build-profile-svgs.mjs';

const run = promisify(execFile);
const root = fileURLToPath(new URL('../', import.meta.url));
const assetsDir = resolve(root, 'assets');
const config = JSON.parse(await readFile(resolve(root, 'profile.config.json'), 'utf8'));
const env = { ...process.env };
if (env.GH_STATS_TOKEN) env.GH_TOKEN = env.GH_STATS_TOKEN;

const FONT_SANS = "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Segoe UI', Inter, Helvetica, Arial, sans-serif";
const FONT_MONO = "'SF Mono', 'JetBrains Mono', 'Fira Code', ui-monospace, Menlo, Consolas, monospace";

const ACCENT_CYCLE = ['claude', 'arcane', 'violet', 'emerald'];

async function ghApi(path, paginate = false) {
  const args = ['api', path];
  if (paginate) args.push('--paginate', '--slurp');
  const { stdout } = await run('gh', args, { env, maxBuffer: 16 * 1024 * 1024 });
  const parsed = JSON.parse(stdout);
  return paginate ? parsed.flat() : parsed;
}

function slugify(fullName) {
  return fullName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function inferVisual(repo) {
  const hay = `${repo.name} ${repo.description || ''} ${(repo.topics || []).join(' ')}`.toLowerCase();
  if (/agent|moa|swarm|orchestrat/.test(hay)) return 'agents';
  if (/bert|transformer|nlp|llm|token|gpt/.test(hay)) return 'transformer';
  if (/3d|ct|mri|vision|medical|spine|voxel/.test(hay)) return 'vision3d';
  if (/graph|kg|rag|ehr|knowledge/.test(hay)) return 'graph';
  return 'neural';
}

function wrapTwoLines(text, maxChars = 60) {
  const clean = (text || 'Open-source AI systems implementation.').replace(/\s+/g, ' ').trim();
  if (clean.length <= maxChars) return [clean, ''];
  const words = clean.split(' ');
  let line1 = '';
  let i = 0;
  while (i < words.length) {
    const next = line1 ? `${line1} ${words[i]}` : words[i];
    if (next.length > maxChars && line1) break;
    line1 = next;
    i++;
  }
  let line2 = words.slice(i).join(' ');
  if (line2.length > maxChars) line2 = line2.slice(0, maxChars - 1).trimEnd() + '…';
  return [line1, line2];
}

function fmtDate(iso) {
  return iso ? iso.slice(0, 10) : '';
}

async function collectProjects() {
  const feat = config.featuredRepos ?? {};
  const manual = feat.manual ?? [];
  const topic = (feat.autoDiscoverTopic ?? '').toLowerCase();
  const maxItems = feat.maxItems ?? 6;
  const overrides = feat.overrides ?? {};

  const discovered = new Map();

  // 1. Explicit manual repos in configured order
  for (const fullName of manual) {
    try {
      const repo = await ghApi(`repos/${fullName}`);
      if (!repo.private) discovered.set(repo.full_name.toLowerCase(), repo);
    } catch {
      console.warn(`Warning: could not fetch configured repo ${fullName}; skipping.`);
    }
  }

  // 2. Auto-discover any public repo tagged with autoDiscoverTopic across user & orgs
  if (topic) {
    const sources = [
      `users/${config.username}/repos?type=owner&per_page=100`,
      ...(config.organizations ?? []).map(org => `orgs/${org}/repos?type=public&per_page=100`),
    ];
    for (const path of sources) {
      try {
        const list = await ghApi(path, true);
        for (const repo of list) {
          if (repo.private || repo.fork || repo.disabled) continue;
          const topics = (repo.topics ?? []).map(t => t.toLowerCase());
          if (topics.includes(topic) && !discovered.has(repo.full_name.toLowerCase())) {
            discovered.set(repo.full_name.toLowerCase(), repo);
          }
        }
      } catch {
        // Ignore org lookup errors if empty/unavailable
      }
    }
  }

  const items = [];
  for (const [idx, repo] of [...discovered.values()].slice(0, maxItems).entries()) {
    const ov = overrides[repo.full_name] ?? overrides[repo.name] ?? {};
    let primaryLanguage = repo.language;
    if (!primaryLanguage) {
      try {
        const langMap = await ghApi(`repos/${repo.full_name}/languages`);
        primaryLanguage = Object.entries(langMap).sort((a, b) => b[1] - a[1])[0]?.[0] || null;
      } catch {
        primaryLanguage = null;
      }
    }
    const topics = (repo.topics ?? []).slice(0, 4);
    const defaultChips = [
      ...(primaryLanguage ? [primaryLanguage] : []),
      ...topics.map(t => t.replace(/-/g, ' ')),
      ...(repo.license?.spdx_id && repo.license.spdx_id !== 'NOASSERTION' ? [repo.license.spdx_id] : []),
    ].filter(Boolean).slice(0, 4);

    const badge = ov.badge
      || [
        primaryLanguage ? primaryLanguage.toUpperCase() : 'OPEN SOURCE',
        repo.license?.spdx_id && repo.license.spdx_id !== 'NOASSERTION' ? repo.license.spdx_id : 'PUBLIC REPO',
      ].join(' · ');

    items.push({
      index: idx,
      slug: slugify(repo.full_name),
      fullName: repo.full_name,
      name: repo.name,
      url: repo.html_url,
      homepage: repo.homepage || '',
      badge,
      tagline: ov.tagline || repo.description || 'Reproducible open-source AI engineering implementation.',
      accent: ov.accent || ACCENT_CYCLE[idx % ACCENT_CYCLE.length],
      visual: ov.visual || inferVisual(repo),
      chips: (ov.chips && ov.chips.length ? ov.chips : defaultChips).slice(0, 4),
      language: primaryLanguage || 'Code',
      stars: repo.stargazers_count ?? 0,
      forks: repo.forks_count ?? 0,
      license: repo.license?.spdx_id && repo.license.spdx_id !== 'NOASSERTION' ? repo.license.spdx_id : '',
      pushedAt: fmtDate(repo.pushed_at),
    });
  }

  return {
    updated: new Date().toISOString().slice(0, 10),
    autoDiscoverTopic: topic || null,
    count: items.length,
    repositories: items,
  };
}

/* =========================================================================
 * FUTURISTIC PER-PROJECT ANIMATED AI VISUALIZER BAY (258 x 116)
 * ========================================================================= */
function renderProjectVisual(kind, t, accent, uid) {
  if (kind === 'agents') {
    // Live Multi-Agent Constellation firing glowing packets into a Knowledge-Graph Fusion Reactor
    return `<g>
      <rect x="0" y="0" width="258" height="116" rx="10" fill="${t.termBg}" stroke="${t.termBorder}" stroke-width="1"/>
      <text x="12" y="17" fill="#64748B" font-family="${FONT_MONO}" font-size="8.6" font-weight="700" letter-spacing="1">MOA-FUSION // LIVE GRAPH</text>
      <circle cx="244" cy="14" r="2.6" fill="#34D399" class="pulse"/>

      <!-- Left 3 Agent Nodes -> Central Reactor -> Synthesized Output -->
      <path d="M40 42 C82 42, 92 64, 134 64" fill="none" stroke="${t.claude}" stroke-opacity="0.45" stroke-width="1.3"/>
      <path d="M40 66 C82 66, 92 64, 134 64" fill="none" stroke="${t.arcane}" stroke-opacity="0.45" stroke-width="1.3"/>
      <path d="M40 90 C82 90, 92 64, 134 64" fill="none" stroke="${t.violet}" stroke-opacity="0.45" stroke-width="1.3"/>
      <path d="M134 64 L218 64" fill="none" stroke="${t.arcaneBright}" stroke-opacity="0.55" stroke-width="1.6" stroke-dasharray="4 4"/>

      <!-- Travelling Agent Signal Packets -->
      <circle r="3" fill="${t.claude}" filter="url(#${uid}-glow)">
        <animateMotion dur="2.1s" repeatCount="indefinite" path="M40 42 C82 42, 92 64, 134 64"/>
      </circle>
      <circle r="3" fill="${t.arcaneBright}" filter="url(#${uid}-glow)">
        <animateMotion dur="2.1s" begin="0.7s" repeatCount="indefinite" path="M40 66 C82 66, 92 64, 134 64"/>
      </circle>
      <circle r="3" fill="${t.violet}" filter="url(#${uid}-glow)">
        <animateMotion dur="2.1s" begin="1.4s" repeatCount="indefinite" path="M40 90 C82 90, 92 64, 134 64"/>
      </circle>
      <circle r="3.2" fill="${t.emerald}" filter="url(#${uid}-glow)">
        <animateMotion dur="1.8s" begin="0.5s" repeatCount="indefinite" path="M134 64 L218 64"/>
      </circle>

      <!-- Agent Nodes -->
      <rect x="16" y="33" width="24" height="18" rx="5" fill="#172338" stroke="${t.claude}" stroke-width="1.1"/>
      <text x="28" y="45" text-anchor="middle" fill="#F1F5F9" font-family="${FONT_MONO}" font-size="8.2" font-weight="700">A1</text>

      <rect x="16" y="57" width="24" height="18" rx="5" fill="#172338" stroke="${t.arcane}" stroke-width="1.1"/>
      <text x="28" y="69" text-anchor="middle" fill="#F1F5F9" font-family="${FONT_MONO}" font-size="8.2" font-weight="700">A2</text>

      <rect x="16" y="81" width="24" height="18" rx="5" fill="#172338" stroke="${t.violet}" stroke-width="1.1"/>
      <text x="28" y="93" text-anchor="middle" fill="#F1F5F9" font-family="${FONT_MONO}" font-size="8.2" font-weight="700">KG</text>

      <!-- Central Fusion Core -->
      <circle cx="134" cy="64" r="21" fill="none" stroke="${t.claude}" stroke-opacity="0.35" stroke-width="1" stroke-dasharray="4 4">
        <animateTransform attributeName="transform" type="rotate" from="0 134 64" to="360 134 64" dur="12s" repeatCount="indefinite"/>
      </circle>
      <circle cx="134" cy="64" r="13" fill="#131F34" stroke="${t.arcaneBright}" stroke-width="1.4"/>
      <circle cx="134" cy="64" r="5" fill="${t.claude}">
        <animate attributeName="r" values="4.2;6.2;4.2" dur="2.2s" repeatCount="indefinite"/>
      </circle>

      <!-- Output Synthesis Block -->
      <rect x="206" y="46" width="38" height="36" rx="7" fill="#122429" stroke="${t.emerald}" stroke-width="1.2"/>
      <line x1="213" y1="57" x2="237" y2="57" stroke="${t.emerald}" stroke-width="1.6" stroke-linecap="round"/>
      <line x1="213" y1="64" x2="233" y2="64" stroke="#7DD3FC" stroke-width="1.6" stroke-linecap="round"/>
      <line x1="213" y1="71" x2="229" y2="71" stroke="${t.claude}" stroke-width="1.6" stroke-linecap="round"/>
      <text x="134" y="106" text-anchor="middle" fill="#64748B" font-family="${FONT_MONO}" font-size="8">MULTI-AGENT → KG FUSION → SYNTHESIS</text>
    </g>`;
  }

  if (kind === 'transformer') {
    // Live Transformer Self-Attention Matrix & Token Stream
    const cells = [];
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 6; c++) {
        const x = 18 + c * 22;
        const y = 30 + r * 16;
        const delay = ((r * 0.25 + c * 0.18) % 2.4).toFixed(2);
        const col = (r + c) % 3 === 0 ? t.arcaneBright : (r + c) % 3 === 1 ? t.violet : t.claude;
        cells.push(`<rect x="${x}" y="${y}" width="17" height="11" rx="2.5" fill="${col}" fill-opacity="0.22">
          <animate attributeName="fill-opacity" values="0.14;0.88;0.14" dur="2.6s" begin="${delay}s" repeatCount="indefinite"/>
        </rect>`);
      }
    }
    return `<g>
      <rect x="0" y="0" width="258" height="116" rx="10" fill="${t.termBg}" stroke="${t.termBorder}" stroke-width="1"/>
      <text x="12" y="17" fill="#64748B" font-family="${FONT_MONO}" font-size="8.6" font-weight="700" letter-spacing="1">SELF-ATTENTION // TOKEN MATRIX</text>
      <circle cx="244" cy="14" r="2.6" fill="${t.arcaneBright}" class="pulse"/>

      <!-- Attention Heatmap Grid -->
      ${cells.join('\n      ')}

      <!-- Right Token Probability Equalizer -->
      <line x1="160" y1="30" x2="160" y2="92" stroke="#1E2D45" stroke-width="1"/>
      <g transform="translate(172, 32)">
        <rect x="0" y="34" width="9" height="24" rx="3" fill="${t.arcane}">
          <animate attributeName="height" values="14;42;22;36;14" dur="2.3s" repeatCount="indefinite"/>
          <animate attributeName="y" values="44;16;36;22;44" dur="2.3s" repeatCount="indefinite"/>
        </rect>
        <rect x="15" y="18" width="9" height="40" rx="3" fill="${t.arcaneBright}">
          <animate attributeName="height" values="36;18;48;26;36" dur="2.0s" repeatCount="indefinite"/>
          <animate attributeName="y" values="22;40;10;32;22" dur="2.0s" repeatCount="indefinite"/>
        </rect>
        <rect x="30" y="26" width="9" height="32" rx="3" fill="${t.violet}">
          <animate attributeName="height" values="20;46;16;38;20" dur="2.5s" repeatCount="indefinite"/>
          <animate attributeName="y" values="38;12;42;20;38" dur="2.5s" repeatCount="indefinite"/>
        </rect>
        <rect x="45" y="14" width="9" height="44" rx="3" fill="${t.claude}">
          <animate attributeName="height" values="42;22;34;50;42" dur="2.2s" repeatCount="indefinite"/>
          <animate attributeName="y" values="16;36;24;8;16" dur="2.2s" repeatCount="indefinite"/>
        </rect>
        <rect x="60" y="28" width="9" height="30" rx="3" fill="${t.emerald}">
          <animate attributeName="height" values="18;38;26;14;18" dur="2.4s" repeatCount="indefinite"/>
          <animate attributeName="y" values="40;20;32;44;40" dur="2.4s" repeatCount="indefinite"/>
        </rect>
      </g>
      <text x="129" y="106" text-anchor="middle" fill="#64748B" font-family="${FONT_MONO}" font-size="8">ENCODER HEADS · EMBEDDING PROJECTION</text>
    </g>`;
  }

  if (kind === 'vision3d') {
    return `<g>
      <rect x="0" y="0" width="258" height="116" rx="10" fill="${t.termBg}" stroke="${t.termBorder}" stroke-width="1"/>
      <text x="12" y="17" fill="#64748B" font-family="${FONT_MONO}" font-size="8.6" font-weight="700" letter-spacing="1">3D VOLUMETRIC // SCAN ENGINE</text>
      <circle cx="244" cy="14" r="2.6" fill="${t.arcaneBright}" class="pulse"/>
      <g transform="translate(129, 60)">
        <polygon points="0,-24 44,-9 0,6 -44,-9" fill="${t.arcane}" fill-opacity="0.14" stroke="${t.arcane}" stroke-width="1.2"/>
        <polygon points="0,-10 44,5 0,20 -44,5" fill="${t.violet}" fill-opacity="0.14" stroke="${t.violet}" stroke-width="1.2"/>
        <polygon points="0,4 44,19 0,34 -44,19" fill="${t.arcane}" fill-opacity="0.1" stroke="${t.arcane}" stroke-opacity="0.65" stroke-width="1.2"/>
        <polygon points="0,-22 44,-7 0,8 -44,-7" fill="${t.arcaneBright}" fill-opacity="0.3" stroke="${t.arcaneBright}" stroke-width="1.6">
          <animateTransform attributeName="transform" type="translate" values="0,0; 0,26; 0,0" dur="3.2s" repeatCount="indefinite"/>
        </polygon>
      </g>
      <text x="129" y="106" text-anchor="middle" fill="#64748B" font-family="${FONT_MONO}" font-size="8">SLICE-TO-VOLUME · ANATOMICAL ALIGNMENT</text>
    </g>`;
  }

  // Universal Futuristic Neural / Graph Visualizer (auto-used for any new published repo)
  return `<g>
    <rect x="0" y="0" width="258" height="116" rx="10" fill="${t.termBg}" stroke="${t.termBorder}" stroke-width="1"/>
    <text x="12" y="17" fill="#64748B" font-family="${FONT_MONO}" font-size="8.6" font-weight="700" letter-spacing="1">AI ENGINE // SIGNAL GRAPH</text>
    <circle cx="244" cy="14" r="2.6" fill="${accent}" class="pulse"/>
    <g stroke="${accent}" stroke-opacity="0.45" stroke-width="1.2" fill="none">
      <path d="M36 44 L112 38 L188 54 L232 62 M36 78 L112 86 L188 70 L232 62 M36 44 L112 86 M36 78 L112 38 M112 38 L188 70 M112 86 L188 54"/>
    </g>
    <circle cx="36" cy="44" r="4.2" fill="${t.claude}"/>
    <circle cx="36" cy="78" r="4.2" fill="${t.arcane}"/>
    <circle cx="112" cy="38" r="4.5" fill="${t.violet}"/>
    <circle cx="112" cy="86" r="4.5" fill="${t.arcane}"/>
    <circle cx="188" cy="54" r="4.5" fill="${t.emerald}"/>
    <circle cx="188" cy="70" r="4.5" fill="${t.claude}"/>
    <circle cx="232" cy="62" r="5.5" fill="${t.arcaneBright}"/>
    <circle r="3" fill="${t.arcaneBright}" filter="url(#${uid}-glow)">
      <animateMotion dur="2.6s" repeatCount="indefinite" path="M36 44 L112 38 L188 54 L232 62"/>
    </circle>
    <circle r="3" fill="${t.claude}" filter="url(#${uid}-glow)">
      <animateMotion dur="2.6s" begin="1.1s" repeatCount="indefinite" path="M36 78 L112 86 L188 70 L232 62"/>
    </circle>
    <text x="129" y="106" text-anchor="middle" fill="#64748B" font-family="${FONT_MONO}" font-size="8">LIVE PUBLIC REPOSITORY · AUTO-SYNCED</text>
  </g>`;
}

/* =========================================================================
 * FULL-WIDTH DESKTOP REPO SHOWCASE CARD (960 x 156) — ZERO LỆCH!
 * ========================================================================= */
function renderDesktopCard(item, mode) {
  const t = THEMES[mode];
  const W = 960;
  const H = 156;
  const accent = t[item.accent] ?? t.arcane;
  const isDark = mode === 'dark';
  const uid = `p${item.index}`;
  const [line1, line2] = wrapTwoLines(item.tagline, 66);

  const badgeW = Math.round(item.badge.length * 6.5 + 22);
  let cx = 28;
  const chipsXml = item.chips.map((chip) => {
    const cw = Math.max(58, Math.round(chip.length * 6.9 + 20));
    const el = `<rect x="${cx}" y="112" width="${cw}" height="24" rx="6" fill="${t.chipBg}" stroke="${t.chipStroke}" stroke-width="0.95"/>
    <text x="${cx + cw / 2}" y="127.5" text-anchor="middle" fill="${t.ink}" font-family="${FONT_MONO}" font-size="10.2" font-weight="600">${esc(chip)}</text>`;
    cx += cw + 8;
    return el;
  }).join('\n    ');

  const metaBits = [
    item.stars > 0 ? `★ ${item.stars}` : null,
    item.language,
    item.license || null,
    item.pushedAt ? `UPDATED ${item.pushedAt}` : null,
  ].filter(Boolean).join('  ·  ');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="${uid}-t ${uid}-d">
  <title id="${uid}-t">${esc(item.name)} (${esc(item.fullName)})</title>
  <desc id="${uid}-d">${esc(item.tagline)}</desc>
  <defs>
    <linearGradient id="${uid}-bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${t.bg0}"/>
      <stop offset="100%" stop-color="${t.bg1}"/>
    </linearGradient>
    <linearGradient id="${uid}-top" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${accent}" stop-opacity="0.95"/>
      <stop offset="55%" stop-color="${accent}" stop-opacity="0.2"/>
      <stop offset="100%" stop-color="${accent}" stop-opacity="0"/>
    </linearGradient>
    <pattern id="${uid}-dots" width="24" height="24" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="0.9" fill="${t.grid}" fill-opacity="${t.gridOp}"/>
    </pattern>
    <filter id="${uid}-glow" x="-60%" y="-60%" width="220%" height="220%">
      <feGaussianBlur stdDeviation="2.2" result="b"/>
      <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
    <clipPath id="${uid}-clip"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="16"/></clipPath>
  </defs>
  <style>
    .pulse { animation: pulse 2.2s ease-in-out infinite; }
    @keyframes pulse { 0%,100% { opacity: 1; } 50% { opacity: 0.3; } }${REDUCED_MOTION_CSS}
  </style>

  <g clip-path="url(#${uid}-clip)">
    <rect width="${W}" height="${H}" fill="url(#${uid}-bg)"/>
    <rect width="${W}" height="${H}" fill="url(#${uid}-dots)"/>
  </g>
  <rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="16" fill="none" stroke="${t.border}" stroke-width="1.2"/>
  <rect x="20" y="1" width="320" height="2.2" rx="1.1" fill="url(#${uid}-top)"/>
  ${cornerBrackets(W, H, accent, 9, 11)}

  <!-- Left 68%: Repo Identity, Tagline, Chips & Live GitHub Metadata -->
  <g font-family="${FONT_MONO}">
    <rect x="28" y="20" width="${badgeW}" height="21" rx="5" fill="${accent}" fill-opacity="${isDark ? '0.16' : '0.12'}"/>
    <text x="39" y="34" fill="${accent}" font-size="9.8" font-weight="700" letter-spacing="0.8">${esc(item.badge)}</text>
    <text x="662" y="34" text-anchor="end" fill="${t.inkMuted}" font-size="9.8" font-weight="600">${esc(metaBits)}</text>
  </g>

  <g font-family="${FONT_SANS}">
    <text x="28" y="70" fill="${t.ink}" font-size="24" font-weight="800" letter-spacing="-0.5">${esc(item.name)}<tspan dx="12" dy="-1" fill="${accent}" font-family="${FONT_MONO}" font-size="11.5" font-weight="600" letter-spacing="0">${esc(item.fullName)} ↗</tspan></text>
    <text x="28" y="95" fill="${t.inkSoft}" font-size="13.4">${esc(line1)}${line2 ? ' ' + esc(line2) : ''}</text>
  </g>

  <!-- Tech Stack Chips -->
  ${chipsXml}

  <!-- Right 32%: Live Futuristic Animated Visualizer Bay -->
  <g transform="translate(682, 20)">
    ${renderProjectVisual(item.visual, t, accent, uid)}
  </g>
</svg>
`;
}

/* =========================================================================
 * MOBILE REPO SHOWCASE CARD (460 x 216) — STACKED CLEANLY FOR PHONES
 * ========================================================================= */
function renderMobileCard(item, mode) {
  const t = THEMES[mode];
  const W = 460;
  const H = 216;
  const accent = t[item.accent] ?? t.arcane;
  const isDark = mode === 'dark';
  const uid = `pm${item.index}`;
  const [line1, line2] = wrapTwoLines(item.tagline, 54);
  const badgeW = Math.min(390, Math.round(item.badge.length * 6.5 + 22));

  let cx = 24;
  const chipsXml = item.chips.slice(0, 4).map((chip) => {
    const cw = Math.max(54, Math.round(chip.length * 6.8 + 18));
    if (cx + cw > W - 22) return '';
    const el = `<rect x="${cx}" y="138" width="${cw}" height="24" rx="6" fill="${t.chipBg}" stroke="${t.chipStroke}" stroke-width="0.95"/>
    <text x="${cx + cw / 2}" y="153.5" text-anchor="middle" fill="${t.ink}" font-family="${FONT_MONO}" font-size="10" font-weight="600">${esc(chip)}</text>`;
    cx += cw + 7;
    return el;
  }).join('\n    ');

  const metaBits = [
    item.stars > 0 ? `★ ${item.stars}` : null,
    item.language,
    item.pushedAt || null,
  ].filter(Boolean).join(' · ');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="${uid}-t ${uid}-d">
  <title id="${uid}-t">${esc(item.name)} (${esc(item.fullName)})</title>
  <desc id="${uid}-d">${esc(item.tagline)}</desc>
  <defs>
    <linearGradient id="${uid}-bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${t.bg0}"/>
      <stop offset="100%" stop-color="${t.bg1}"/>
    </linearGradient>
    <linearGradient id="${uid}-top" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${accent}" stop-opacity="0.95"/>
      <stop offset="65%" stop-color="${accent}" stop-opacity="0.2"/>
      <stop offset="100%" stop-color="${accent}" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <style>
    .pulse { animation: pulse 2.2s ease-in-out infinite; }
    @keyframes pulse { 0%,100% { opacity: 1; } 50% { opacity: 0.3; } }${REDUCED_MOTION_CSS}
  </style>

  <rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="14" fill="url(#${uid}-bg)" stroke="${t.border}" stroke-width="1.2"/>
  <rect x="16" y="1" width="220" height="2" rx="1" fill="url(#${uid}-top)"/>
  ${cornerBrackets(W, H, accent, 8, 9)}

  <rect x="24" y="20" width="${badgeW}" height="21" rx="5" fill="${accent}" fill-opacity="${isDark ? '0.16' : '0.12'}"/>
  <text x="34" y="34" fill="${accent}" font-family="${FONT_MONO}" font-size="9.6" font-weight="700" letter-spacing="0.8">${esc(item.badge)}</text>
  <circle cx="${W - 28}" cy="30" r="3.4" fill="${accent}" class="pulse"/>

  <g font-family="${FONT_SANS}">
    <text x="24" y="72" fill="${t.ink}" font-size="22" font-weight="800" letter-spacing="-0.4">${esc(item.name)}</text>
    <text x="24" y="98" fill="${t.inkSoft}" font-size="13">${esc(line1)}</text>
    ${line2 ? `<text x="24" y="118" fill="${t.inkSoft}" font-size="13">${esc(line2)}</text>` : ''}
  </g>

  ${chipsXml}

  <line x1="24" y1="176" x2="${W - 24}" y2="176" stroke="${t.borderSoft}" stroke-width="1"/>
  <circle cx="29" cy="193" r="2.8" fill="${accent}"/>
  <text x="39" y="196.5" fill="${t.inkMuted}" font-family="${FONT_MONO}" font-size="9.5" font-weight="600">${esc(metaBits)}</text>
  <text x="${W - 24}" y="196.5" text-anchor="end" fill="${accent}" font-family="${FONT_MONO}" font-size="10.2" font-weight="700">${esc(item.fullName)} ↗</text>
</svg>
`;
}

/* =========================================================================
 * SECTION BANNER HEADER (960 x 42 Desktop / 460 x 42 Mobile) — ALIGNED!
 * ========================================================================= */
function renderSectionBanner(count, topic, mode, mobile = false) {
  const t = THEMES[mode];
  const W = mobile ? 460 : 960;
  const H = 40;
  const rightText = mobile
    ? `${count} FEATURED · AUTO-SYNCED`
    : `${count} PUBLISHED REPOS · CONFIG + TOPIC:${(topic || 'manual').toUpperCase()} AUTO-SYNC`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="02 · Open-Source Builds">
  <rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="10" fill="${t.panel}" stroke="${t.border}" stroke-width="1.1"/>
  <circle cx="20" cy="20" r="3.4" fill="${t.claude}"/>
  <text x="32" y="24" fill="${t.arcane}" font-family="${FONT_MONO}" font-size="${mobile ? '10.2' : '11.2'}" font-weight="700" letter-spacing="1.5">[ 02 // OPEN-SOURCE BUILDS ]</text>
  <text x="${W - 20}" y="24" text-anchor="end" fill="${t.inkMuted}" font-family="${FONT_MONO}" font-size="${mobile ? '9' : '9.8'}" font-weight="600" letter-spacing="0.7">${esc(rightText)}</text>
</svg>
`;
}

/* =========================================================================
 * AUTO-SYNC README.md OPEN_SOURCE_SHOWCASE BLOCK
 * ========================================================================= */
async function syncReadmeBlock(data) {
  const readmePath = resolve(root, 'README.md');
  const content = await readFile(readmePath, 'utf8');
  const startTag = '<!-- OPEN_SOURCE_SHOWCASE:START -->';
  const endTag = '<!-- OPEN_SOURCE_SHOWCASE:END -->';
  const startIdx = content.indexOf(startTag);
  const endIdx = content.indexOf(endTag);
  if (startIdx === -1 || endIdx === -1 || endIdx < startIdx) return;

  const lines = [
    startTag,
    '<picture>',
    '  <source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="assets/header-oss-mobile-dark.svg" />',
    '  <source media="(max-width: 600px)" srcset="assets/header-oss-mobile-light.svg" />',
    '  <source media="(prefers-color-scheme: dark)" srcset="assets/header-oss-dark.svg" />',
    '  <img src="assets/header-oss-light.svg" width="100%" alt="02 · Open-Source Builds — auto-synced from profile.config.json and GitHub topic profile-showcase" />',
    '</picture>',
    '',
  ];

  for (const item of data.repositories) {
    lines.push(`<a href="${item.url}">`);
    lines.push('  <picture>');
    lines.push(`    <source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="assets/repo-${item.slug}-mobile-dark.svg" />`);
    lines.push(`    <source media="(max-width: 600px)" srcset="assets/repo-${item.slug}-mobile-light.svg" />`);
    lines.push(`    <source media="(prefers-color-scheme: dark)" srcset="assets/repo-${item.slug}-dark.svg" />`);
    lines.push(`    <img src="assets/repo-${item.slug}-light.svg" width="100%" alt="${esc(item.name)} — ${esc(item.tagline)}" />`);
    lines.push('  </picture>');
    lines.push('</a>');
    lines.push('');
  }
  lines.push(endTag);

  const updated = content.slice(0, startIdx) + lines.join('\n') + content.slice(endIdx + endTag.length);
  if (updated !== content) {
    await writeFile(readmePath, updated, 'utf8');
  }
}

const data = process.argv.includes('--render-only')
  ? JSON.parse(await readFile(resolve(root, 'assets/projects.json'), 'utf8'))
  : await collectProjects();

await mkdir(assetsDir, { recursive: true });

// Remove stale repo-*.svg cards before writing fresh ones
for (const file of await readdir(assetsDir)) {
  if (/^repo-.*\.svg$/.test(file)) {
    await unlink(resolve(assetsDir, file));
  }
}

const outputs = {
  'projects.json': `${JSON.stringify(data, null, 2)}\n`,
};

for (const mode of ['dark', 'light']) {
  outputs[`header-oss-${mode}.svg`] = renderSectionBanner(data.count, data.autoDiscoverTopic, mode, false);
  outputs[`header-oss-mobile-${mode}.svg`] = renderSectionBanner(data.count, data.autoDiscoverTopic, mode, true);
  for (const item of data.repositories) {
    outputs[`repo-${item.slug}-${mode}.svg`] = renderDesktopCard(item, mode);
    outputs[`repo-${item.slug}-mobile-${mode}.svg`] = renderMobileCard(item, mode);
  }
}

for (const [name, content] of Object.entries(outputs)) {
  await writeFile(resolve(assetsDir, name), content, 'utf8');
}

await syncReadmeBlock(data);
console.log(`Rendered ${data.count} Open-Source showcase repos (${data.repositories.map(r => r.fullName).join(', ')}).`);
