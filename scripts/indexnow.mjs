#!/usr/bin/env node
/**
 * Submit CalcDaily URLs to IndexNow (Bing, Yandex, Seznam, Naver and others).
 *
 * Run manually after a deploy that adds or changes pages:
 *   npm run indexnow             # every URL in the live sitemap
 *   npm run indexnow -- --dry-run
 *   npm run indexnow -- https://calcdaily.app/some/page   # specific URLs only
 *
 * Not wired into build or deploy on purpose. The key is public by design:
 * IndexNow verifies ownership by fetching public/<key>.txt from the site.
 */

const HOST = "calcdaily.app";
const ORIGIN = `https://${HOST}`;
const KEY = "1d0dfc508a6d841965bb7e1f83e170bb";
const KEY_LOCATION = `${ORIGIN}/${KEY}.txt`;
const SITEMAP_URL = `${ORIGIN}/sitemap.xml`;
const ENDPOINT = "https://api.indexnow.org/indexnow";
const MAX_URLS_PER_REQUEST = 10_000;

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const explicitUrls = args.filter((a) => !a.startsWith("--"));

async function fetchText(url) {
  const res = await fetch(url, { headers: { "User-Agent": "calcdaily-indexnow" } });
  if (!res.ok) throw new Error(`GET ${url} returned ${res.status}`);
  return res.text();
}

async function sitemapUrls() {
  const xml = await fetchText(SITEMAP_URL);
  const locs = [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => m[1]);
  return [...new Set(locs)];
}

function onHost(url) {
  try {
    return new URL(url).host === HOST;
  } catch {
    return false;
  }
}

async function main() {
  const urls = (explicitUrls.length > 0 ? explicitUrls : await sitemapUrls()).filter(
    onHost,
  );
  if (urls.length === 0) {
    throw new Error(`No ${HOST} URLs to submit.`);
  }

  // IndexNow rejects the request if the key file is missing, so check first.
  const served = await fetchText(KEY_LOCATION).then(
    (t) => t.trim(),
    () => "",
  );
  if (served !== KEY) {
    const msg = `${KEY_LOCATION} does not serve the key yet. Deploy it first.`;
    if (!dryRun) throw new Error(msg);
    console.warn(`Warning: ${msg}`);
  }

  console.log(`${urls.length} URL(s) from ${explicitUrls.length > 0 ? "arguments" : SITEMAP_URL}`);
  if (dryRun) {
    for (const url of urls) console.log(`  ${url}`);
    console.log("Dry run: nothing submitted.");
    return;
  }

  for (let i = 0; i < urls.length; i += MAX_URLS_PER_REQUEST) {
    const urlList = urls.slice(i, i + MAX_URLS_PER_REQUEST);
    const res = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({ host: HOST, key: KEY, keyLocation: KEY_LOCATION, urlList }),
    });
    const body = (await res.text()).trim();
    // 200 = accepted, 202 = accepted, key validation pending.
    if (res.status !== 200 && res.status !== 202) {
      throw new Error(`IndexNow returned ${res.status}${body ? `: ${body}` : ""}`);
    }
    console.log(`Submitted ${urlList.length} URL(s): HTTP ${res.status}`);
  }
}

main().catch((err) => {
  console.error(`indexnow: ${err.message}`);
  process.exit(1);
});
