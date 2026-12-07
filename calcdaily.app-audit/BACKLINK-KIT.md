# CalcDaily backlink kit

Goal: 10–20 real links from trusted sites, so Google crawls and indexes calcdaily.app more.
Rules: no paid links, no link swaps, no fake reviews. Say you built it whenever you post.

---

## 1. Copy to paste (reuse everywhere)

**Name:** CalcDaily

**URL:** https://calcdaily.app

**Tagline (under 60 characters):**
> 42 free calculators that run in your browser, no signup

**Short description (about 160 characters):**
> Free online calculators for dates, money, health, math and home energy. 42 tools, instant results, no signup. Everything runs in your browser.

**Long description:**
> CalcDaily is a free collection of 42 everyday calculators: days between dates, age, business days, loans, compound interest, savings goals, VAT/GST, zakat, BMI, calories, running pace, GPA, percentages, electricity cost, solar panels and more.
>
> Every calculation runs in your browser, so nothing you type is sent to a server or stored. There are no accounts, no paywalls and no sign-up walls. Each tool explains its formula, includes worked examples, and is checked by automated tests (391 of them).
>
> I built it because most calculator sites are slow, ad-heavy, or ask for an email before showing a result.

**Categories / tags:** Calculator, Productivity, Finance, Education, Health, Utilities, Free tools

**Logo:** `public/brand/calcdaily-logo.svg`   **Social image:** https://calcdaily.app/opengraph-image

**Maker:** Ahmad, Pakistan

---

## 2. Where to submit (in order)

| # | Site | Link type | Time | Notes |
|---|---|---|---|---|
| 1 | **Bing Webmaster Tools**: bing.com/webmasters | Not a link, but faster indexing | 3 min | "Import from Google Search Console" in one click, then submit the sitemap. Also feeds ChatGPT/Copilot search |
| 2 | **AlternativeTo**: alternativeto.net | Dofollow-ish, high trust | 5 min | Add CalcDaily as an alternative to *Calculator.net* and *Omni Calculator* |
| 3 | **SaaSHub**: saashub.com/services/submit | Dofollow | 5 min | Free listing. **Submit it yourself**: SaaSHub asks that AI agents not submit. List competitors (Omni Calculator, Calculator.net), or it goes to the bottom of the queue. Verifying with an @calcdaily.app email raises priority |
| 4 | **Product Hunt**: producthunt.com | High trust | 20 min | Launch Tue–Thu, 00:01 PT. Use the Product Hunt post text below. Prepare 3–4 screenshots |
| 5 | **Indie Hackers**: indiehackers.com | Profile + post | 10 min | Add the product, then write a "how I built it" post (see dev.to outline) |
| 6 | **Hacker News (Show HN)**: news.ycombinator.com/submit | Traffic + mentions | 5 min | Use the Show HN text below. Weekday morning US time |
| 7 | **dev.to / Hashnode / Medium** | Your own article with links | 1–2 h | Technical write-up (outline below). Earns natural links |
| 8 | **GitHub profile README** | Profile link | 5 min | Add "Building https://calcdaily.app" to `github.com/ahmadabbasdev` |
| 9 | **LinkedIn + X profiles** | Profile link | 5 min | Put the URL in your bio/website field |
| 10 | **Uneed**: uneed.best | Dofollow | 5 min | Free launch queue |
| 11 | **Fazier**: fazier.com | Dofollow | 5 min | Free launch |
| 12 | **Crunchbase**: crunchbase.com | Company profile | 10 min | Adds an entity signal for Google and AI search |

---

## 3. Product Hunt post

**Name:** CalcDaily  **Tagline:** 42 free calculators that run in your browser, no signup

**First comment (from the maker):**
> Hi Product Hunt 👋 I'm Ahmad.
>
> I kept landing on calculator sites that were slow, covered in ads, or wanted my email before showing an answer. So I built CalcDaily: 42 calculators for dates, money, health, math and home energy.
>
> - Everything runs in your browser, and nothing you type leaves your device
> - No account, no paywall
> - Every tool shows its formula and worked examples, and is backed by automated tests
>
> Favourites so far: the business-days calculator (it handles holidays), the debt payoff planner (snowball vs avalanche) and the zakat calculator.
>
> I'd love to hear which calculator you'd want next.

---

## 4. Show HN

**Title:** `Show HN: CalcDaily – 42 calculators that run entirely in the browser`

**Text:**
> I built a set of everyday calculators (date spans, business days with holidays, loans, compound interest, zakat, BMI, pace, GPA, electricity cost, and more) as a statically rendered Next.js site. All the math runs client-side, so inputs never leave the browser, and each calculator's logic is covered by unit tests (391 so far).
>
> I'd appreciate feedback on accuracy and edge cases, especially the business-days holiday handling and the state income tax pages.

---

## 5. Reddit / Quora: answer, don't advertise

Only answer questions where a calculator actually solves the problem, and say you made it.
Check each subreddit's self-promotion rules first. Link to **one specific tool**, never just the homepage.

| Question type | Where to look | Tool to link |
|---|---|---|
| "How many working days between X and Y?" | r/excel, r/projectmanagement, Quora | /date-time/business-days-calculator |
| "How much zakat do I owe on gold/savings?" | r/islam, r/MuslimLounge, Quora | /finance/zakat-calculator |
| "Snowball vs avalanche, which is faster?" | r/personalfinance, r/povertyfinance | /finance/debt-payoff-calculator |
| "What pace do I need for a sub-2h half?" | r/running, r/AdvancedRunning | /health/pace-calculator |
| "How do I calculate my GPA/CGPA?" | r/college, r/GradSchool | /math/gpa-calculator |
| "How much does running my AC/heater cost?" | r/HomeImprovement, r/energy | /home-energy/electricity-cost-calculator |
| "What size solar system do I need?" | r/solar, r/SolarDIY | /home-energy/solar-panel-calculator |

**Template:**
> [Answer the question fully in 2–4 sentences, with the actual formula or number.]
>
> If you'd rather not do it by hand, I built a free calculator for exactly this: [link]. It runs in your browser and doesn't need a signup.

---

## 6. dev.to / Indie Hackers article outline

**Title:** "I built 42 calculators with Next.js. Here's what I learned about testing math"

1. Why: the problems with existing calculator sites
2. Architecture: static pages, client-side math, pure utility functions in `src/lib/utils/*`
3. Testing: 391 Vitest tests, and the edge cases that bit me (leap years, DST, rounding money)
4. SEO lessons: canonical host switch, honest sitemap lastmod, FAQ schema
5. What's next. Ask readers which calculator to build next

Link 3–5 specific tools in context, not a list of links at the end.

---

## 7. Tracker

| Site | Submitted | Live URL | Notes |
|---|---|---|---|
| Bing Webmaster | ✅ 2026-12-07 | bing.com/webmasters | Site already verified; sitemap crawled Dec 3 (56 URLs, 0 errors); all 56 URLs sent via URL Submission |
| AlternativeTo | ✅ 2026-12-07 | alternativeto.net/software/calcdaily/ | In normal review queue (free; optional $15 priority review). Alternatives: Omni Calculator, Calculator.net |
| SaaSHub | | | |
| Product Hunt | Prepared | | Launch pack + screenshots in `producthunt/`. Suggested launch Tue 15 Dec 2026, 00:01 PT (13:01 PKT). You post it as maker |
| Indie Hackers | | | |
| Show HN | | | |
| dev.to article | Drafted | | `article/i-built-42-calculators.md` + `article/POSTING.md`. Post dev.to first, then Hashnode (canonical → dev.to), short version on Indie Hackers |
| GitHub README | | | |
| LinkedIn / X | | | |
| Uneed | | | |
| Fazier | | | |
| Crunchbase | | | |
