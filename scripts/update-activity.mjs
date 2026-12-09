import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const config = JSON.parse(await readFile(resolve(root, 'profile.config.json'), 'utf8'));
const run = promisify(execFile);

const FONT_SANS = "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Segoe UI', Inter, Helvetica, Arial, sans-serif";
const FONT_MONO = "'SF Mono', 'JetBrains Mono', 'Fira Code', ui-monospace, Menlo, Consolas, monospace";

// Activity uses the public profile calendar, independently of private code access.
const query = `query($login:String!,$from:DateTime!,$to:DateTime!){user(login:$login){createdAt contributionsCollection(from:$from,to:$to){totalCommitContributions totalPullRequestContributions totalIssueContributions totalPullRequestReviewContributions restrictedContributionsCount contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}}}}`;

async function fetchYear(year, today) {
  const from = `${year}-01-01T00:00:00Z`;
  const to = year === Number(today.slice(0, 4)) ? `${today}T23:59:59Z` : `${year}-12-31T23:59:59Z`;
  const { stdout } = await run('gh', ['api', 'graphql', '-f', `query=${query}`, '-f', `login=${config.username}`, '-f', `from=${from}`, '-f', `to=${to}`], { maxBuffer: 8 * 1024 * 1024 });
  const response = JSON.parse(stdout);
  if (response.errors || !response.data?.user) throw Error('Could not fetch a complete GitHub contribution calendar. Existing cards are unchanged.');
  return response.data.user;
}

function summarize(years, today) {
  const counts = new Map();
  for (const [year, user] of years) {
    for (const week of user.contributionsCollection.contributionCalendar.weeks) {
      for (const day of week.contributionDays) {
        if (day.date.startsWith(String(year)) && day.date <= today) counts.set(day.date, day.contributionCount);
      }
    }
  }
  const days = [...counts].sort(([a], [b]) => a.localeCompare(b)).map(([date, count]) => ({ date, count }));
  let longest = 0, currentRun = 0, previous;
  for (const day of days) {
    const sequential = previous && Date.parse(day.date) - Date.parse(previous) === 86400000;
    currentRun = day.count ? (sequential ? currentRun + 1 : 1) : 0;
    longest = Math.max(longest, currentRun);
    previous = day.date;
  }
  let index = days.length - 1;
  // An unfinished day with zero contributions does not terminate yesterday's streak.
  if (days[index]?.date === today && days[index].count === 0) index--;
  let current = 0, expected = index >= 0 ? days[index].date : today;
  while (index >= 0 && days[index].date === expected && days[index].count > 0) {
    current++;
    expected = new Date(Date.parse(expected) - 86400000).toISOString().slice(0, 10);
    index--;
  }
  const year = Number(today.slice(0, 4));
  const collection = years.find(([y]) => y === year)[1].contributionsCollection;
  const yearDays = days.filter(day => day.date.startsWith(String(year)));
  const annualCalendars = years.map(([y, user]) => {
    const counted = days.filter(day => day.date.startsWith(String(y))).reduce((sum, day) => sum + day.count, 0);
    const reported = user.contributionsCollection.contributionCalendar.totalContributions;
    if (counted !== reported) throw Error(`Contribution calendar totals differ for ${y}; existing activity cards are unchanged.`);
    return { year: y, contributions: counted };
  }).sort((a, b) => a.year - b.year);
  return {
    updated: today, timezone: 'UTC', username: config.username,
    source: 'GitHub contribution calendar; counts follow profile visibility, including restricted aggregate contributions returned by GitHub. Not a count of commits alone.',
    lifetime: { contributions: days.reduce((total, day) => total + day.count, 0), currentStreakDays: current, longestStreakDays: longest },
    yearToDate: { year, contributions: yearDays.reduce((total, day) => total + day.count, 0), commitContributions: collection.totalCommitContributions, pullRequestContributions: collection.totalPullRequestContributions, issueContributions: collection.totalIssueContributions, reviewContributions: collection.totalPullRequestReviewContributions, restrictedContributions: collection.restrictedContributionsCount },
    annualCalendars,
    recentDays: days.slice(-90),
  };
}

const esc = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[char]));

function rankMeta(data) {
  const total = data.lifetime.contributions;
  const streak = data.lifetime.currentStreakDays;
  const level = Math.floor(total / 100);
  const nextMilestone = Math.ceil((total + 1) / 1000) * 1000;
  const pct = Math.max(0, Math.min(100, (total / nextMilestone) * 100));
  let rank = 'A-RANK BUILDER';
  if (total >= 8000 && streak >= 90) rank = 'S-RANK ARCHITECT';
  else if (total >= 5000) rank = 'S-RANK BUILDER';
  else if (total >= 2500) rank = 'A-RANK ARCHITECT';

  // Compute YoY multiplier from annualCalendars if prior year > 0
  const cal = data.annualCalendars ?? [];
  const currYearEntry = cal.find(c => c.year === data.yearToDate.year);
  const prevYearEntry = cal.find(c => c.year === data.yearToDate.year - 1);
  let yoyLabel = `${data.yearToDate.year} YTD`;
  if (currYearEntry && prevYearEntry && prevYearEntry.contributions > 0) {
    const ratio = currYearEntry.contributions / prevYearEntry.contributions;
    if (ratio >= 1.5) yoyLabel = `▲ ${ratio.toFixed(1)}× vs ${prevYearEntry.year}`;
    else if (ratio >= 1.0) yoyLabel = `+${Math.round((ratio - 1) * 100)}% vs ${prevYearEntry.year}`;
  }
  return { level, nextMilestone, pct, rank, yoyLabel };
}

function cornerBrackets(w, h, color, pad = 10, len = 13) {
  return `<g fill="none" stroke="${color}" stroke-width="1.5" stroke-opacity="0.72" stroke-linecap="square">
    <path d="M${pad} ${pad + len}V${pad}H${pad + len}"/>
    <path d="M${w - pad - len} ${pad}H${w - pad}V${pad + len}"/>
    <path d="M${pad} ${h - pad - len}V${h - pad}H${pad + len}"/>
    <path d="M${w - pad - len} ${h - pad}H${w - pad}V${h - pad - len}"/>
  </g>`;
}

function render(data, dark, mobile) {
  const W = mobile ? 460 : 960;
  const H = mobile ? 524 : 344;
  const t = dark ? {
    bg0: '#090D16', bg1: '#0F172A', panel: '#11192B', border: '#1E2D45', borderSoft: '#172338',
    grid: '#38BDF8', gridOp: '0.06', ink: '#F1F5F9', soft: '#94A3B8', muted: '#64748B',
    claude: '#E07A5F', arcane: '#38BDF8', arcaneBright: '#00E5FF', violet: '#818CF8', emerald: '#34D399',
    track: '#172338', chipBg: '#152036', chipStroke: '#253756',
  } : {
    bg0: '#FCFBF8', bg1: '#F1F5FC', panel: '#FFFFFF', border: '#D4DFEE', borderSoft: '#E2E8F0',
    grid: '#0284C7', gridOp: '0.065', ink: '#0F172A', soft: '#475569', muted: '#64748B',
    claude: '#C85A3B', arcane: '#0284C7', arcaneBright: '#0EA5E9', violet: '#4F46E5', emerald: '#059669',
    track: '#E2E8F0', chipBg: '#EEF4FC', chipStroke: '#CBD5E1',
  };

  const meta = rankMeta(data);
  const maxDay = Math.max(1, ...data.recentDays.map(d => d.count));
  const isRecord = data.lifetime.currentStreakDays > 0 && data.lifetime.currentStreakDays >= data.lifetime.longestStreakDays;

  const tilesData = [
    {
      value: data.lifetime.contributions.toLocaleString('en-US'),
      label: 'LIFETIME CONTRIBUTIONS',
      sub: `LV. ${meta.level} · NEXT ${(meta.nextMilestone / 1000).toFixed(0)}K`,
      accent: t.ink,
      subColor: t.muted,
      dot: null,
    },
    {
      value: `${data.lifetime.currentStreakDays}d`,
      label: 'ACTIVE DAILY STREAK',
      sub: isRecord ? '● NEW ALL-TIME RECORD' : `BEST ${data.lifetime.longestStreakDays}d`,
      accent: t.arcane,
      subColor: t.emerald,
      dot: t.emerald,
    },
    {
      value: data.yearToDate.contributions.toLocaleString('en-US'),
      label: `${data.yearToDate.year} OUTPUT`,
      sub: meta.yoyLabel,
      accent: t.claude,
      subColor: t.emerald,
      dot: null,
    },
    {
      value: `${maxDay}`,
      label: '90D PEAK BURST / DAY',
      sub: `LONGEST STREAK ${data.lifetime.longestStreakDays}d`,
      accent: t.violet,
      subColor: t.muted,
      dot: null,
    },
  ];

  // Tiles layout
  const tileW = mobile ? 196 : 216;
  const tileH = 74;
  const tilesXml = tilesData.map((tile, i) => {
    const x = mobile ? 26 + (i % 2) * 212 : 28 + i * 229;
    const y = mobile ? 86 + Math.floor(i / 2) * 86 : 86;
    const dotXml = tile.dot
      ? `<circle cx="${x + tileW - 16}" cy="${y + 16}" r="3.5" fill="${tile.dot}" class="pulse"/>`
      : '';
    return `<g>
      <rect x="${x}" y="${y}" width="${tileW}" height="${tileH}" rx="10" fill="${t.panel}" stroke="${t.border}" stroke-width="1"/>
      <rect x="${x + 12}" y="${y + 1}" width="46" height="2" rx="1" fill="${tile.accent}" fill-opacity="0.7"/>
      ${dotXml}
      <text x="${x + 14}" y="${y + 33}" fill="${tile.accent}" font-family="${FONT_SANS}" font-size="25" font-weight="800" letter-spacing="-0.6">${esc(tile.value)}</text>
      <text x="${x + 14}" y="${y + 50}" fill="${t.soft}" font-family="${FONT_MONO}" font-size="9.2" font-weight="600" letter-spacing="0.7">${esc(tile.label)}</text>
      <text x="${x + 14}" y="${y + 64}" fill="${tile.subColor}" font-family="${FONT_MONO}" font-size="8.8" font-weight="600">${esc(tile.sub)}</text>
    </g>`;
  }).join('\n  ');

  // 90-day sparkline area chart
  const chartX = mobile ? 26 : 28;
  const chartY = mobile ? 270 : 176;
  const chartW = mobile ? 408 : 614;
  const chartH = mobile ? 110 : 128;
  const plotLeft = chartX + 14;
  const plotRight = chartX + chartW - 14;
  const plotW = plotRight - plotLeft;
  const plotTop = chartY + 34;
  const plotBottom = chartY + chartH - 22;
  const plotH = plotBottom - plotTop;

  const coords = data.recentDays.map((day, i) => {
    const px = plotLeft + (i / Math.max(1, data.recentDays.length - 1)) * plotW;
    const py = plotBottom - (day.count / maxDay) * plotH;
    return [px, py, day.count];
  });
  const pts = coords.map(([px, py]) => `${px.toFixed(1)},${py.toFixed(1)}`).join(' ');
  const lastPt = coords[coords.length - 1] ?? [plotRight, plotBottom, 0];
  const peakPt = coords.reduce((best, cur) => (cur[2] > best[2] ? cur : best), coords[0] ?? [plotLeft, plotBottom, 0]);
  const firstDate = data.recentDays[0]?.date ?? data.updated;

  // Annual velocity mini bar chart (2021 -> current year)
  const annX = mobile ? 26 : 656;
  const annY = mobile ? 390 : 176;
  const annW = mobile ? 408 : 276;
  const annH = mobile ? 104 : 128;
  const annual = (data.annualCalendars ?? []).slice(-6);
  const maxYear = Math.max(1, ...annual.map(a => a.contributions));
  const barAreaTop = annY + (mobile ? 48 : 48);
  const barAreaBottom = annY + annH - 22;
  const barMaxH = Math.max(20, barAreaBottom - barAreaTop);
  const slotW = (annW - 28) / Math.max(1, annual.length);
  const barW = Math.min(24, Math.max(12, slotW - 10));

  const annualBars = annual.map((item, idx) => {
    const bx = annX + 14 + idx * slotW + (slotW - barW) / 2;
    const ratio = item.contributions / maxYear;
    const bh = Math.max(4, Math.pow(ratio, 0.58) * barMaxH);
    const by = barAreaBottom - bh;
    const isCurrent = item.year === data.yearToDate.year;
    const fill = isCurrent ? 'url(#barHot)' : t.arcane;
    const fillOp = isCurrent ? '1' : (dark ? '0.52' : '0.48');
    const shortVal = item.contributions >= 1000 ? `${(item.contributions / 1000).toFixed(1)}k` : String(item.contributions);
    return `<g>
      <rect x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="${barW.toFixed(1)}" height="${bh.toFixed(1)}" rx="3" fill="${fill}" fill-opacity="${fillOp}"/>
      <text x="${(bx + barW / 2).toFixed(1)}" y="${(by - 5).toFixed(1)}" text-anchor="middle" fill="${isCurrent ? t.claude : t.muted}" font-family="${FONT_MONO}" font-size="8.5" font-weight="${isCurrent ? '700' : '500'}">${esc(shortVal)}</text>
      <text x="${(bx + barW / 2).toFixed(1)}" y="${barAreaBottom + 13}" text-anchor="middle" fill="${isCurrent ? t.ink : t.muted}" font-family="${FONT_MONO}" font-size="8.8" font-weight="${isCurrent ? '700' : '500'}">${String(item.year).slice(-2)}</text>
    </g>`;
  }).join('\n    ');

  // XP progress bar geometry
  const xpX = mobile ? 26 : 28;
  const xpY = 58;
  const xpW = W - (mobile ? 52 : 56);
  const xpFillW = Math.max(16, (meta.pct / 100) * xpW);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="act-title act-desc">
  <title id="act-title">Builder System Telemetry &amp; GitHub Activity</title>
  <desc id="act-desc">Live GitHub contribution telemetry: ${data.lifetime.contributions} total contributions, ${data.lifetime.currentStreakDays}-day active streak, ${data.yearToDate.contributions} contributions in ${data.yearToDate.year}, 90-day daily curve, and annual velocity.</desc>
  <defs>
    <linearGradient id="abg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${t.bg0}"/>
      <stop offset="100%" stop-color="${t.bg1}"/>
    </linearGradient>
    <linearGradient id="xpGrad" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${t.claude}"/>
      <stop offset="55%" stop-color="${t.arcane}"/>
      <stop offset="100%" stop-color="${t.arcaneBright}"/>
    </linearGradient>
    <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${t.arcane}" stop-opacity="${dark ? '0.32' : '0.24'}"/>
      <stop offset="100%" stop-color="${t.arcane}" stop-opacity="0.01"/>
    </linearGradient>
    <linearGradient id="barHot" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${t.claude}"/>
      <stop offset="100%" stop-color="${t.arcane}"/>
    </linearGradient>
    <linearGradient id="radarGrad" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${t.arcaneBright}" stop-opacity="0"/>
      <stop offset="50%" stop-color="${t.arcaneBright}" stop-opacity="0.45"/>
      <stop offset="100%" stop-color="${t.arcaneBright}" stop-opacity="0"/>
    </linearGradient>
    <pattern id="adots" width="24" height="24" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="1" fill="${t.grid}" fill-opacity="${t.gridOp}"/>
    </pattern>
    <clipPath id="aclip"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="16"/></clipPath>
    <clipPath id="plotClip"><rect x="${plotLeft}" y="${plotTop - 4}" width="${plotW}" height="${plotH + 6}"/></clipPath>
    <clipPath id="xpClip"><rect x="${xpX}" y="${xpY}" width="${xpFillW.toFixed(1)}" height="7" rx="3.5"/></clipPath>
  </defs>

  <style>
    .pulse { animation: pulse 2s ease-in-out infinite; }
    .radar { animation: radar 5.4s ease-in-out infinite; }
    .shimmer { animation: shimmer 3.6s ease-in-out infinite; }
    @keyframes pulse { 0%,100% { opacity: 1; } 50% { opacity: 0.28; } }
    @keyframes radar { 0% { transform: translateX(-40px); opacity: 0; } 12% { opacity: 1; } 88% { opacity: 1; } 100% { transform: translateX(${plotW + 20}px); opacity: 0; } }
    @keyframes shimmer { 0% { transform: translateX(-140px); } 100% { transform: translateX(${xpW + 140}px); } }
    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after { animation: none !important; }
    }
  </style>

  <g clip-path="url(#aclip)">
    <rect width="${W}" height="${H}" fill="url(#abg)"/>
    <rect width="${W}" height="${H}" fill="url(#adots)"/>
  </g>
  <rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="16" fill="none" stroke="${t.border}" stroke-width="1.2"/>
  ${cornerBrackets(W, H, t.arcane, 9, 12)}

  <!-- Top System Header -->
  <g font-family="${FONT_MONO}">
    <text x="${xpX}" y="31" fill="${t.arcane}" font-size="${mobile ? '9.8' : '11.2'}" font-weight="700" letter-spacing="${mobile ? '1.1' : '1.6'}">${mobile ? '[ 03 // SYSTEM STATUS ]' : '[ 03 // SYSTEM STATUS &amp; TELEMETRY ]'}</text>
    <rect x="${W - (mobile ? 210 : 244)}" y="15" width="${mobile ? 184 : 216}" height="22" rx="6" fill="${t.chipBg}" stroke="${t.chipStroke}"/>
    <circle cx="${W - (mobile ? 198 : 231)}" cy="26" r="3" fill="${t.claude}"/>
    <text x="${W - (mobile ? 189 : 221)}" y="30" fill="${t.ink}" font-size="${mobile ? '8.6' : '10.2'}" font-weight="700" letter-spacing="${mobile ? '0.5' : '0.8'}">LV.${meta.level} · ${esc(meta.rank)}</text>

    <!-- XP Progress Bar -->
    <text x="${xpX}" y="51" fill="${t.muted}" font-size="9.3" letter-spacing="0.7">XP PROGRESS → ${meta.nextMilestone.toLocaleString('en-US')} MILESTONE</text>
    <text x="${W - xpX}" y="51" text-anchor="end" fill="${t.arcane}" font-size="9.3" font-weight="700">${data.lifetime.contributions.toLocaleString('en-US')} / ${meta.nextMilestone.toLocaleString('en-US')} (${meta.pct.toFixed(1)}%)</text>
    <rect x="${xpX}" y="${xpY}" width="${xpW}" height="7" rx="3.5" fill="${t.track}"/>
    <rect x="${xpX}" y="${xpY}" width="${xpFillW.toFixed(1)}" height="7" rx="3.5" fill="url(#xpGrad)"/>
    <g clip-path="url(#xpClip)">
      <rect x="${xpX}" y="${xpY}" width="110" height="7" fill="#FFFFFF" fill-opacity="0.35" class="shimmer"/>
    </g>
  </g>

  <!-- 4 Telemetry Metric Tiles -->
  ${tilesXml}

  <!-- 90-Day Velocity Waveform -->
  <g>
    <rect x="${chartX}" y="${chartY}" width="${chartW}" height="${chartH}" rx="10" fill="${t.panel}" stroke="${t.border}" stroke-width="1"/>
    <text x="${plotLeft}" y="${chartY + 19}" fill="${t.soft}" font-family="${FONT_MONO}" font-size="9.5" font-weight="600" letter-spacing="0.8">90-DAY VELOCITY STREAM · CONTRIBUTIONS / DAY</text>
    <text x="${plotRight}" y="${chartY + 19}" text-anchor="end" fill="${t.arcane}" font-family="${FONT_MONO}" font-size="9.2">PEAK ${maxDay}</text>
    <line x1="${plotLeft}" y1="${plotTop}" x2="${plotRight}" y2="${plotTop}" stroke="${t.borderSoft}" stroke-dasharray="3 4"/>
    <line x1="${plotLeft}" y1="${(plotTop + plotBottom) / 2}" x2="${plotRight}" y2="${(plotTop + plotBottom) / 2}" stroke="${t.borderSoft}" stroke-dasharray="3 4"/>
    <line x1="${plotLeft}" y1="${plotBottom}" x2="${plotRight}" y2="${plotBottom}" stroke="${t.border}"/>

    <g clip-path="url(#plotClip)">
      <polygon points="${plotLeft},${plotBottom} ${pts} ${plotRight},${plotBottom}" fill="url(#areaGrad)"/>
      <polyline points="${pts}" fill="none" stroke="${t.arcane}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
      <rect x="${plotLeft}" y="${plotTop - 2}" width="36" height="${plotH + 4}" fill="url(#radarGrad)" class="radar"/>
    </g>

    <!-- Peak day marker -->
    <circle cx="${peakPt[0].toFixed(1)}" cy="${peakPt[1].toFixed(1)}" r="3.4" fill="${t.claude}"/>
    <circle cx="${peakPt[0].toFixed(1)}" cy="${peakPt[1].toFixed(1)}" r="6.5" fill="${t.claude}" fill-opacity="0.22"/>

    <!-- Live endpoint beacon -->
    <circle cx="${lastPt[0].toFixed(1)}" cy="${lastPt[1].toFixed(1)}" r="6" fill="${t.arcaneBright}" fill-opacity="0.24" class="pulse"/>
    <circle cx="${lastPt[0].toFixed(1)}" cy="${lastPt[1].toFixed(1)}" r="3" fill="${t.arcaneBright}"/>

    <text x="${plotLeft}" y="${plotBottom + 14}" fill="${t.muted}" font-family="${FONT_MONO}" font-size="8.8">${esc(firstDate)}</text>
    <text x="${plotRight}" y="${plotBottom + 14}" text-anchor="end" fill="${t.muted}" font-family="${FONT_MONO}" font-size="8.8">${esc(data.updated)} UTC</text>
  </g>

  <!-- Annual Velocity Curve (Reawakening Trajectory) -->
  <g>
    <rect x="${annX}" y="${annY}" width="${annW}" height="${annH}" rx="10" fill="${t.panel}" stroke="${t.border}" stroke-width="1"/>
    <text x="${annX + 14}" y="${annY + 19}" fill="${t.soft}" font-family="${FONT_MONO}" font-size="9.5" font-weight="600" letter-spacing="0.8">ANNUAL TRAJECTORY</text>
    <text x="${annX + annW - 14}" y="${annY + 19}" text-anchor="end" fill="${t.claude}" font-family="${FONT_MONO}" font-size="9" font-weight="700">${esc(meta.yoyLabel)}</text>
    <line x1="${annX + 14}" y1="${barAreaBottom}" x2="${annX + annW - 14}" y2="${barAreaBottom}" stroke="${t.border}"/>
    ${annualBars}
  </g>

  <!-- Footer -->
  <text x="${xpX}" y="${H - 13}" fill="${t.muted}" font-family="${FONT_MONO}" font-size="${mobile ? '8.2' : '8.8'}">${mobile ? 'GitHub Calendar API (UTC) · commits, PRs, issues, reviews &amp; restricted' : 'GitHub Calendar API (UTC) · contributions include commits, PRs, issues, reviews &amp; restricted activity'}</text>
  ${mobile ? '' : `<text x="${W - xpX}" y="${H - 13}" text-anchor="end" fill="${t.muted}" font-family="${FONT_MONO}" font-size="8.8">AUTO-SYNCED DAILY · ${esc(data.updated)}</text>`}
</svg>
`;
}

let data;
if (process.argv.includes('--render-only')) {
  data = JSON.parse(await readFile(resolve(root, 'assets/activity.json'), 'utf8'));
} else {
  const today = new Date().toISOString().slice(0, 10);
  const currentYear = Number(today.slice(0, 4));
  const current = await fetchYear(currentYear, today);
  const firstYear = Number(current.createdAt.slice(0, 4));
  const years = [[currentYear, current]];
  for (let year = firstYear; year < currentYear; year++) years.push([year, await fetchYear(year, today)]);
  data = summarize(years, today);
}

await mkdir(resolve(root, 'assets'), { recursive: true });
const outputs = { 'activity.json': JSON.stringify(data, null, 2) + '\n' };
for (const dark of [false, true]) {
  for (const mobile of [false, true]) {
    outputs[`activity-${mobile ? 'mobile-' : ''}${dark ? 'dark' : 'light'}.svg`] = render(data, dark, mobile);
  }
}
for (const [name, content] of Object.entries(outputs)) {
  await writeFile(resolve(root, 'assets', name), content);
}
console.log(`Activity updated through ${data.updated}: ${data.lifetime.contributions} contributions; current streak ${data.lifetime.currentStreakDays} days; longest ${data.lifetime.longestStreakDays} days.`);
