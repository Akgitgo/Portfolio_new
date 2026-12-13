import fs from 'node:fs';
import path from 'node:path';

/**
 * Fetches 26 weeks of GitHub contribution activity for `GITHUB_USERNAME` (default: Akgitgo).
 *
 * Modes:
 * 1. If `GITHUB_TOKEN` is set: uses GitHub GraphQL `contributionCalendar`.
 * 2. Else if `FETCH_GITHUB=1` is set: fetches the public HTML contributions fragment.
 * 3. If neither env var is set (or fetch fails offline): keeps existing `src/data/githubHeatmap.json`
 *    (which ships with synthetic sample data totaling 578 contributions, best day 14).
 */

const OUT_PATH = path.resolve(process.cwd(), 'src/data/githubHeatmap.json');
const USERNAME = process.env.GITHUB_USERNAME || 'Akgitgo';
const TOKEN = process.env.GITHUB_TOKEN || '';
const FORCE_PUBLIC = process.env.FETCH_GITHUB === '1';

function computeLevel(count, maxCount) {
  if (count <= 0) return 0;
  const ratio = count / Math.max(1, maxCount);
  if (ratio <= 0.25) return 1;
  if (ratio <= 0.5) return 2;
  if (ratio <= 0.75) return 3;
  return 4;
}

function buildPayload(days, username, isSample) {
  const sliced = days.slice(-182);
  const weeks = [];
  for (let i = 0; i < sliced.length; i += 7) {
    weeks.push({ days: sliced.slice(i, i + 7) });
  }
  let totalContributions = 0;
  let bestDay = { date: '', count: 0 };
  for (const d of sliced) {
    totalContributions += d.count;
    if (d.count > bestDay.count) {
      bestDay = { date: d.date, count: d.count };
    }
  }
  const maxCount = Math.max(1, bestDay.count);
  for (const w of weeks) {
    for (const d of w.days) {
      if (typeof d.level !== 'number') {
        d.level = computeLevel(d.count, maxCount);
      }
    }
  }
  return {
    username,
    isSample,
    updatedAt: new Date().toISOString().slice(0, 10),
    totalContributions,
    bestDay,
    weeks,
  };
}

async function fetchViaGraphQL(username, token) {
  const to = new Date();
  const from = new Date(to);
  from.setUTCDate(from.getUTCDate() - 181);

  const query = `
    query($login: String!, $from: DateTime!, $to: DateTime!) {
      user(login: $login) {
        contributionsCollection(from: $from, to: $to) {
          contributionCalendar {
            weeks {
              contributionDays {
                date
                contributionCount
                contributionLevel
              }
            }
          }
        }
      }
    }
  `;

  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      'User-Agent': 'portfolio-heatmap-fetcher',
    },
    body: JSON.stringify({
      query,
      variables: { login: username, from: from.toISOString(), to: to.toISOString() },
    }),
  });

  if (!res.ok) throw new Error(`GitHub GraphQL HTTP ${res.status}`);
  const json = await res.json();
  const calWeeks = json?.data?.user?.contributionsCollection?.contributionCalendar?.weeks;
  if (!Array.isArray(calWeeks)) throw new Error('Missing contributionCalendar in GraphQL response');

  const levelMap = {
    NONE: 0,
    FIRST_QUARTILE: 1,
    SECOND_QUARTILE: 2,
    THIRD_QUARTILE: 3,
    FOURTH_QUARTILE: 4,
  };

  const days = calWeeks.flatMap((w) =>
    w.contributionDays.map((d) => ({
      date: d.date,
      count: d.contributionCount,
      level: levelMap[d.contributionLevel] ?? undefined,
    }))
  );

  return buildPayload(days, username, false);
}

async function fetchViaPublicPage(username) {
  const url = `https://github.com/users/${encodeURIComponent(username)}/contributions`;
  const res = await fetch(url, {
    headers: { 'User-Agent': 'portfolio-heatmap-fetcher' },
  });
  if (!res.ok) throw new Error(`GitHub contributions page HTTP ${res.status}`);
  const html = await res.text();

  // Extract date, level, and count from GitHub's contributions markup
  const tipCounts = new Map();
  const tipRe = /for="(contribution-day-component-[^"]+)"[^>]*>([^<]+)</g;
  let tm;
  while ((tm = tipRe.exec(html)) !== null) {
    const text = tm[2].trim();
    const numMatch = text.match(/^(\d+)\s+contribution/i);
    tipCounts.set(tm[1], numMatch ? Number(numMatch[1]) : 0);
  }

  const dayRe = /<td[^>]*data-date="(\d{4}-\d{2}-\d{2})"[^>]*>/g;
  const days = [];
  let dm;
  while ((dm = dayRe.exec(html)) !== null) {
    const tag = dm[0];
    const date = dm[1];
    const idMatch = tag.match(/id="(contribution-day-component-[^"]+)"/);
    const lvlMatch = tag.match(/data-level="(\d)"/);
    const level = lvlMatch ? Number(lvlMatch[1]) : 0;
    const count = idMatch && tipCounts.has(idMatch[1]) ? tipCounts.get(idMatch[1]) : level * 3;
    days.push({ date, count, level });
  }

  if (!days.length) throw new Error('No contribution cells parsed from public page');
  days.sort((a, b) => a.date.localeCompare(b.date));
  return buildPayload(days, username, false);
}

async function main() {
  if (!TOKEN && !FORCE_PUBLIC) {
    if (fs.existsSync(OUT_PATH)) {
      console.log('[heatmap] No GITHUB_TOKEN or FETCH_GITHUB=1 set; keeping existing JSON.');
      return;
    }
  }

  try {
    const payload = TOKEN
      ? await fetchViaGraphQL(USERNAME, TOKEN)
      : await fetchViaPublicPage(USERNAME);
    fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
    fs.writeFileSync(OUT_PATH, JSON.stringify(payload, null, 2) + '\n', 'utf8');
    console.log(
      `[heatmap] Updated ${OUT_PATH} for ${USERNAME} (${payload.totalContributions} total, best ${payload.bestDay.count}).`
    );
  } catch (err) {
    console.warn(`[heatmap] Fetch skipped/failed (${err.message}); keeping existing JSON.`);
  }
}

main();
