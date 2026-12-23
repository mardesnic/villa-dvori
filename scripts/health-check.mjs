// Checks that the live site works: every sitemap page loads, the key files
// are served, the HTTPS certificate is valid, the Airbnb calendar is
// fresh and the last deploy passed. Run with `npm run health`. Exits 1 on a problem.
import { execSync } from 'node:child_process';
import tls from 'node:tls';

const SITE = 'https://villadvori.com';
const problems = [];
const ok = msg => console.log(`OK    ${msg}`);
const bad = msg => {
  problems.push(msg);
  console.log(`FAIL  ${msg}`);
};
const sh = cmd =>
  execSync(cmd, {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'ignore'],
  }).trim();

async function get(url) {
  const res = await fetch(url, { redirect: 'follow' });
  return { status: res.status, text: await res.text() };
}

// 1. Every page in the sitemap loads with a title and no untranslated keys.
const sitemap = await get(`${SITE}/sitemap.xml`);
const urls = [...sitemap.text.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
if (urls.length === 0) bad('sitemap.xml has no URLs');
const failed = [];
for (let i = 0; i < urls.length; i += 8) {
  await Promise.all(
    urls.slice(i, i + 8).map(async url => {
      try {
        const { status, text } = await get(url);
        if (status !== 200) failed.push(`${url} -> HTTP ${status}`);
        else if (!/<title>[^<]+<\/title>/.test(text))
          failed.push(`${url} -> no <title>`);
        else if (/>(pages|faq|photos|cookies)\.[a-zA-Z.]+</.test(text))
          failed.push(`${url} -> untranslated key`);
      } catch (e) {
        failed.push(`${url} -> ${e.message}`);
      }
    })
  );
}
if (failed.length) failed.forEach(bad);
else ok(`all ${urls.length} sitemap pages load`);

// 2. Files for crawlers and AI agents.
for (const path of ['/robots.txt', '/llms.txt']) {
  const { status, text } = await get(`${SITE}${path}`);
  if (status === 200 && text.length > 50) ok(`${path} is served`);
  else bad(`${path} -> HTTP ${status}`);
}

// 3. Google Analytics tag ships in the JS (it loads only after cookie consent).
const home = await get(`${SITE}/`);
const chunks = [
  ...new Set(home.text.match(/\/_next\/static\/chunks\/[^"]+\.js/g) || []),
];
let gaFound = false;
for (const c of chunks) {
  if ((await get(`${SITE}${c}`)).text.includes('G-8E0LXCYR05')) {
    gaFound = true;
    break;
  }
}
if (gaFound) ok('Google Analytics tag is in the site code');
else bad('Google Analytics ID G-8E0LXCYR05 not found in the site JS');

// 4. HTTPS certificate.
const daysLeft = await new Promise(resolve => {
  const s = tls.connect(
    443,
    'villadvori.com',
    { servername: 'villadvori.com' },
    () => {
      const until = new Date(s.getPeerCertificate().valid_to);
      s.end();
      resolve(Math.floor((until - Date.now()) / 86400000));
    }
  );
  s.on('error', () => resolve(-1));
});
if (daysLeft > 14) ok(`HTTPS certificate valid for ${daysLeft} more days`);
else bad(`HTTPS certificate expires in ${daysLeft} days`);

// 5. Every workflow run fetches availability from Airbnb, commits it with a
//    new "generated" time and redeploys. A Cloudflare Worker (worker/) starts
//    one every 30 minutes. Over 3 h means it stopped, most likely because its
//    GitHub token expired.
try {
  const { generated } = JSON.parse(
    sh(
      'gh api -H "Accept: application/vnd.github.raw" "repos/{owner}/{repo}/contents/data/availability.json?ref=main"'
    )
  );
  const hours = (Date.now() - new Date(generated)) / 3600000;
  const msg = `calendar was read from Airbnb ${hours.toFixed(1)} h ago`;
  if (hours <= 3) ok(msg);
  else bad(msg);
} catch {
  bad('could not read data/availability.json from GitHub');
}
try {
  // The last finished run of one kind. A newer run cancels an older one, so
  // cancelled runs say nothing.
  const lastRun = event =>
    JSON.parse(
      sh(
        `gh run list --workflow deploy.yml --event ${event} --limit 20 --json conclusion,status,displayTitle`
      )
    ).find(r => r.status === 'completed' && r.conclusion !== 'cancelled');
  const lastSync = lastRun('workflow_dispatch');
  if (!lastSync) bad('no completed availability run found');
  else if (lastSync.conclusion !== 'success')
    bad(`last availability run ${lastSync.conclusion}`);
  else ok('last availability run passed');
  const lastPush = lastRun('push');
  if (lastPush && lastPush.conclusion !== 'success')
    bad(
      `last deploy of a code change ${lastPush.conclusion}: ${lastPush.displayTitle}`
    );
  else if (lastPush)
    ok(`last deploy of a code change passed (${lastPush.displayTitle})`);
} catch {
  bad('could not read workflow runs (is gh logged in?)');
}

console.log(
  problems.length ? `\n${problems.length} problem(s)` : '\nAll checks passed'
);
process.exit(problems.length ? 1 : 0);
