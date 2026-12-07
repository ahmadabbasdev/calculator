# calcdaily.app SEO + GEO audit — 2026-12-01

Business type: free online tools / calculators (SaaS-like utility site), launched 2026-09-26.

## Search Console status (all 54 sitemap URLs inspected)

| Coverage | Count | Meaning |
|---|---|---|
| Submitted and indexed | 1 | Homepage only |
| Crawled – currently not indexed | 22 | Google fetched it fine and chose not to index yet |
| URL is unknown to Google | 31 | Never crawled |
| Page with redirect | www.* and http://* variants | Expected after the www → apex switch |

## The two "failed" items in the Pages report

1. **Page with redirect**: `www.calcdaily.app/*` and `http://calcdaily.app/*`. All of them 308 to the
   matching `https://calcdaily.app/*` URL, and Google already treats the apex URL as canonical.
   This is the correct setup. "Validate fix" on this reason always shows *Failed*,
   because these URLs are meant to keep redirecting. **No fix needed. Don't validate it.**
2. **Crawled – currently not indexed**: every inspected page passed the technical checks
   (fetch OK, robots allowed, indexing allowed, user canonical = Google canonical).
   The causes are a 9-week-old domain, the www → apex move in early November, and
   almost no external links. Validation fails until Google decides to index the pages.
   This isn't a code fix.

## Technical checks

- robots.txt allows all crawlers, and the sitemap is declared and valid (54 URLs, 0 errors, last read 2026-11-29)
- Sitemap lastmod now uses real content dates (fixed 2026-11-29)
- HTTPS: TLS 1.3, Let's Encrypt; apex and www certificates are each valid; HSTS is on
- http → https, www → apex and trailing-slash variants all return 308 to the canonical URL
- Each page has one canonical pointing to itself; no `noindex` in production
- Server-rendered HTML with 800–1,500 unique words per tool; about 1% of text is shared between pages
- JSON-LD: WebApplication, FAQPage, BreadcrumbList, ItemList and WebSite all valid
- `/games` and `/games/palworld-breeding-calculator` return 404 on purpose (draft gating).
  Nothing links to them and Google doesn't know them, so there's no impact.
- Low: no Content-Security-Policy header, and HSTS has no includeSubDomains. Security hygiene only; not an indexing factor.

## GEO / AI search

- GPTBot, ClaudeBot, PerplexityBot, OAI-SearchBot and Google-Extended can all fetch pages (HTTP 200)
- `/llms.txt` is present (9 KB)
- FAQ schema and answer-first content are in place on calculator pages

## Action plan

### Week 1
- Don't click "Validate fix" on *Page with redirect*
- URL Inspection → Request indexing, about 10 per day, starting with pages that already had impressions:
  time-duration, BMI, days-between-dates, business-days, pregnancy-due-date, average,
  add-subtract-days, loan, compound-interest, percentage
- Then request the never-crawled ones: zakat, gold-value, budget, salary-to-hourly, profit-margin, pace

### Weeks 2–4
- Earn the first 10–20 links from other sites: Product Hunt, AlternativeTo, Indie Hackers, relevant subreddits/Quora answers,
  calculator and tool directories, and your GitHub profile
- Pause new tool launches until the 31 never-crawled URLs have been crawled
- Merge the thin hubs (`/creators` has 1 tool, `/everyday-life` has 2) or keep them out of the sitemap until they're fuller

### Ongoing
- Re-inspect weekly; expect gradual indexing over 2–6 weeks
