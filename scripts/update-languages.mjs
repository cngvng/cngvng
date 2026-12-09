import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

const run = promisify(execFile);
const root = fileURLToPath(new URL('../', import.meta.url));
const config = JSON.parse(await readFile(resolve(root, 'profile.config.json'), 'utf8'));
const env = { ...process.env };
if (env.GH_STATS_TOKEN) env.GH_TOKEN = env.GH_STATS_TOKEN;

const FONT_SANS = "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Segoe UI', Inter, Helvetica, Arial, sans-serif";
const FONT_MONO = "'SF Mono', 'JetBrains Mono', 'Fira Code', ui-monospace, Menlo, Consolas, monospace";

async function api(path, paginate = false) {
  const args = ['api', path];
  if (paginate) args.push('--paginate', '--slurp');
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const { stdout } = await run('gh', args, { env, maxBuffer: 24 * 1024 * 1024 });
      const data = JSON.parse(stdout);
      return paginate ? data.flat() : data;
    } catch (error) {
      if (attempt === 2 || !/HTTP 50[0234]|ETIMEDOUT|ECONNRESET/.test(error.message)) {
        // Never print the child environment or a private repository URL.
        throw new Error('GitHub API request failed. No cards were updated. Check authentication, permissions, and API rate limits.', { cause: undefined });
      }
      await new Promise(done => setTimeout(done, 1000 * (attempt + 1)));
    }
  }
}

async function mapLimit(items, fn, limit = 4) {
  const output = new Array(items.length);
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(items.length, limit) }, async () => {
    while (next < items.length) {
      const index = next++;
      output[index] = await fn(items[index]);
    }
  }));
  return output;
}

const exclude = new Set(config.excludeRepositories.map(name => name.toLowerCase()));
function eligible(repo) {
  return (!repo.private || config.includePrivate)
    && (!repo.fork || !config.excludeForks)
    && !repo.disabled
    && !exclude.has(repo.full_name.toLowerCase());
}

async function collect() {
  const personalPath = config.includePrivate
    ? 'user/repos?affiliation=owner&per_page=100'
    : `users/${config.username}/repos?type=owner&per_page=100`;
  const personal = (await api(personalPath, true))
    .filter(repo => repo.owner.login.toLowerCase() === config.username.toLowerCase());
  const organizations = [...new Set(config.organizations)];
  const orgLists = await mapLimit(organizations, org => api(
    `orgs/${org}/repos?type=${config.includePrivate ? 'all' : 'public'}&per_page=100`, true));
  const unique = new Map([...personal, ...orgLists.flat()].filter(eligible).map(repo => [repo.id, repo]));
  const rows = await mapLimit([...unique.values()], async repo => ({
    repository: repo.full_name,
    private: repo.private,
    group: repo.owner.login.toLowerCase() === config.username.toLowerCase() ? 'personal' : 'organizations',
    languages: await api(`repos/${repo.full_name}/languages`),
  }));
  const groups = {};
  for (const group of ['personal', 'organizations']) {
    const subset = rows.filter(row => row.group === group);
    const languages = {};
    for (const row of subset) {
      for (const [name, bytes] of Object.entries(row.languages)) {
        languages[name] = (languages[name] ?? 0) + bytes;
      }
    }
    groups[group] = {
      repositoryCount: subset.length,
      repositoriesWithDetectedLanguages: subset.filter(row => Object.keys(row.languages).length).length,
      languages: Object.fromEntries(Object.entries(languages).sort((a, b) => b[1] - a[1])),
    };
  }
  return {
    updated: new Date().toISOString().slice(0, 10),
    metric: 'GitHub Linguist source bytes on default branches; not personal authorship or proficiency',
    scope: { username: config.username, organizations, includePrivate: config.includePrivate,
      excludeForks: config.excludeForks, excludeRepositories: config.excludeRepositories },
    groups,
    // Private names and per-repository private breakdowns must never be published.
    repositories: rows.filter(row => !row.private).sort((a, b) => a.repository.localeCompare(b.repository)),
    privateRepositoryCount: rows.filter(row => row.private).length,
  };
}

const colors = {
  Python: '#38BDF8',
  'Jupyter Notebook': '#E07A5F',
  TypeScript: '#818CF8',
  JavaScript: '#FACC15',
  HTML: '#FB7185',
  CSS: '#C084FC',
  Shell: '#34D399',
  Dart: '#0EA5E9',
  'C++': '#F472B6',
  CMake: '#A3E635',
  Other: '#94A3B8',
};

const xml = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[char]);

function fmtBytes(b) {
  if (b >= 1_000_000) return `${(b / 1_000_000).toFixed(2)} MB`;
  if (b >= 1_000) return `${(b / 1_000).toFixed(1)} KB`;
  return `${b} B`;
}

function cornerBrackets(w, h, color, pad = 9, len = 10) {
  return `<g fill="none" stroke="${color}" stroke-width="1.4" stroke-opacity="0.7" stroke-linecap="square">
    <path d="M${pad} ${pad + len}V${pad}H${pad + len}"/>
    <path d="M${w - pad - len} ${pad}H${w - pad}V${pad + len}"/>
    <path d="M${pad} ${h - pad - len}V${h - pad}H${pad + len}"/>
    <path d="M${w - pad - len} ${h - pad}H${w - pad}V${h - pad - len}"/>
  </g>`;
}

function render(data, theme, mobile = false) {
  const dark = theme === 'dark';
  const t = dark ? {
    bg0: '#090D16', bg1: '#0F172A', panel: '#11192B', border: '#1E2D45',
    ink: '#F1F5F9', soft: '#94A3B8', muted: '#64748B', arcane: '#38BDF8', track: '#172338',
  } : {
    bg0: '#FCFBF8', bg1: '#F1F5FC', panel: '#FFFFFF', border: '#D4DFEE',
    ink: '#0F172A', soft: '#475569', muted: '#64748B', arcane: '#0284C7', track: '#E2E8F0',
  };

  const W = mobile ? 460 : 960;
  const combined = { repositoryCount: 0, languages: {} };
  for (const group of Object.values(data.groups)) {
    combined.repositoryCount += group.repositoryCount;
    for (const [name, bytes] of Object.entries(group.languages)) {
      combined.languages[name] = (combined.languages[name] ?? 0) + bytes;
    }
  }
  combined.languages = Object.fromEntries(Object.entries(combined.languages).sort((a, b) => b[1] - a[1]));

  const entries = Object.entries(combined.languages);
  const visible = entries.slice(0, config.maxLanguages);
  const remainder = entries.slice(config.maxLanguages).reduce((sum, [, bytes]) => sum + bytes, 0);
  if (remainder) visible.push(['Other', remainder]);

  const total = visible.reduce((sum, [, bytes]) => sum + bytes, 0);
  const cols = mobile ? 1 : 3;
  const rows = Math.max(1, Math.ceil(visible.length / cols));
  const rowStep = mobile ? 28 : 30;
  const H = 148 + rows * rowStep;
  const padX = 28;
  const barW = W - padX * 2;
  const barY = 76;

  let offset = 0;
  const bars = visible.map(([name, bytes]) => {
    const w = total ? Math.max(4, (bytes / total) * barW) : 0;
    const rect = `<rect x="${(padX + offset).toFixed(1)}" y="${barY}" width="${w.toFixed(1)}" height="9" fill="${colors[name] ?? '#818CF8'}"/>`;
    offset += w;
    return rect;
  }).join('');

  const gap = 22;
  const colW = cols === 1 ? (W - padX * 2) : (W - padX * 2 - gap * (cols - 1)) / cols;
  const legend = visible.map(([name, bytes], i) => {
    const col = i % cols;
    const lx = padX + col * (colW + gap);
    const ly = 112 + Math.floor(i / cols) * rowStep;
    const pct = total ? (bytes / total) * 100 : 0;
    const pctLabel = pct > 0 && pct < 0.1 ? '&lt;0.1%' : `${pct.toFixed(1)}%`;
    return `<g>
      <circle cx="${lx + 5}" cy="${ly - 4}" r="4" fill="${colors[name] ?? '#818CF8'}"/>
      <text x="${lx + 16}" y="${ly}" fill="${t.ink}" font-family="${FONT_SANS}" font-size="12" font-weight="600">${xml(name)}</text>
      <text x="${lx + colW}" y="${ly}" text-anchor="end" fill="${t.soft}" font-family="${FONT_MONO}" font-size="11">${pctLabel} · ${fmtBytes(bytes)}</text>
    </g>`;
  }).join('\n  ');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="lang-title lang-desc">
  <title id="lang-title">Language Telemetry Across Public Projects</title>
  <desc id="lang-desc">Public source-code languages across cngvng personal repositories and own project organizations: ${xml(data.scope.organizations.join(', '))}.</desc>
  <defs>
    <linearGradient id="lbg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${t.bg0}"/>
      <stop offset="100%" stop-color="${t.bg1}"/>
    </linearGradient>
    <clipPath id="barClip"><rect x="${padX}" y="${barY}" width="${barW}" height="9" rx="4.5"/></clipPath>
  </defs>
  <style>
    .lshimmer { animation: lshim 4s ease-in-out infinite; }
    @keyframes lshim { 0% { transform: translateX(-100px); } 100% { transform: translateX(${barW + 100}px); } }
    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after { animation: none !important; }
    }
  </style>
  <rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="14" fill="url(#lbg)" stroke="${t.border}" stroke-width="1.2"/>
  ${cornerBrackets(W, H, t.arcane, 8, 9)}

  <text x="${padX}" y="30" fill="${t.arcane}" font-family="${FONT_MONO}" font-size="10.5" font-weight="700" letter-spacing="1.4">[ TELEMETRY // SOURCE CODE ]</text>
  <text x="${W - padX}" y="30" text-anchor="end" fill="${t.muted}" font-family="${FONT_MONO}" font-size="9.8">${combined.repositoryCount} PUBLIC REPOS · ${fmtBytes(total)}</text>

  <text x="${padX}" y="58" fill="${t.ink}" font-family="${FONT_SANS}" font-size="17" font-weight="700">Languages Across Shipped Code</text>

  <rect x="${padX}" y="${barY}" width="${barW}" height="9" rx="4.5" fill="${t.track}"/>
  <g clip-path="url(#barClip)">
    ${bars}
    <rect x="${padX}" y="${barY}" width="90" height="9" fill="#FFFFFF" fill-opacity="0.28" class="lshimmer"/>
  </g>

  ${total ? legend : `<text x="${padX}" y="116" fill="${t.muted}" font-family="${FONT_MONO}" font-size="11.5">No detected source languages.</text>`}

  <text x="${padX}" y="${H - 15}" fill="${t.muted}" font-family="${FONT_MONO}" font-size="9">${mobile ? 'Linguist bytes · non-forks · sites excluded' : 'Linguist default-branch bytes · non-forks · websites excluded'}</text>
  <text x="${W - padX}" y="${H - 15}" text-anchor="end" fill="${t.muted}" font-family="${FONT_MONO}" font-size="9">${data.updated} UTC</text>
</svg>
`;
}

const data = process.argv.includes('--render-only')
  ? JSON.parse(await readFile(resolve(root, 'assets/languages.json'), 'utf8'))
  : await collect();

const outputs = {
  'languages.json': `${JSON.stringify(data, null, 2)}\n`,
  'languages-light.svg': render(data, 'light'),
  'languages-dark.svg': render(data, 'dark'),
  'languages-mobile-light.svg': render(data, 'light', true),
  'languages-mobile-dark.svg': render(data, 'dark', true),
};
await mkdir(resolve(root, 'assets'), { recursive: true });
for (const [name, content] of Object.entries(outputs)) {
  await writeFile(resolve(root, 'assets', name), content);
}
console.log(`Updated language overview: ${data.groups.personal.repositoryCount} personal + ${data.groups.organizations.repositoryCount} organization repositories. Private included: ${data.scope.includePrivate}.`);
