---
title: I built 42 calculators with Next.js. Here's what testing the math taught me
published: false
description: Business days with holidays, loans that end at exactly zero, zakat in tolas, overnight shifts. The edge cases that bit me, and the 391 tests that caught them.
tags: nextjs, testing, javascript, webdev
cover_image: https://calcdaily.app/opengraph-image
---

Ten weeks ago I started building [CalcDaily](https://calcdaily.app), a set of everyday calculators: days between dates, loans, BMI, GPA, zakat, electricity cost and so on. It now has 42 of them.

Calculators look like the easiest thing on the web to build. A form, a formula, a number. In practice almost every one hid an edge case that would quietly return a wrong answer. Not a crash, just a number that's slightly off, which is worse.

This post covers how the project is set up and the bugs the tests caught.

## The setup

- **Next.js 16 (App Router), React 19, Tailwind 4.** Every calculator page is statically rendered, so the explanation, formula, FAQ and worked examples are in the HTML before any JavaScript runs.
- **All the math runs in the browser.** Nothing you type is sent to a server. That's a privacy feature, and it also means there's no backend to maintain.
- **Every formula lives in a pure function** in `src/lib/utils/`, one file per calculator, with a matching `.test.ts` next to it. The React component only collects inputs and displays results.
- **Vitest** for tests: 37 test files, 391 tests, run before every deploy.

The rule that made this work: **the component is never allowed to do math.** If a number appears on screen, it came from a tested function. Most of the bugs below were caught because that rule made them easy to test.

## 1. Business days: test the fast version against a slow one

Counting working days between two dates sounds like a loop. For a few weeks, it is. But people also ask "how many business days until 2030?", and with holidays layered on top I wanted it to be arithmetic, not iteration:

1. Count full weeks × working days per week
2. Walk the leftover days (at most 6)
3. Subtract holidays that fall on a *working* weekday in the range

Step 3 is where it goes wrong. Christmas on a Saturday must not be subtracted twice. Two holiday sources listing the same date must count once. Change the weekend to Friday–Saturday and every assumption shifts.

So the module ships **two** implementations: the fast one the page uses, and a deliberately dumb brute-force one that steps through every day:

```ts
/** Brute-force weekday+holiday count for tests and verification. */
export function countBusinessDaysBruteForce(start, end, options = {}) {
  let count = 0;
  let cursor = range.start;
  for (let i = 0; i < range.totalDays; i++) {
    if (isWorkingDay(cursor, nonWorking, holidays)) count += 1;
    cursor = addDays(cursor, 1);
  }
  return count;
}
```

One test then generates random date ranges, random weekend settings and random holidays, and asserts that both versions return the same count every time. The brute-force version is too slow to ship but obviously correct, which makes it the perfect oracle. Plus the hand-checked cases:

```ts
it("Mon 2025-12-22 to Fri 2025-12-26 inclusive: 5 weekdays, 4 with Dec 25", ...)
it("dedupes two holidays on the same date", ...)
```

Holiday lists are generated **at build time** into static JSON with the `date-holidays` package, which is only a dev dependency. The browser loads a small file for the selected country instead of a whole holiday library.

👉 [Business Days Calculator](https://calcdaily.app/date-time/business-days-calculator)

## 2. Loans: the last payment has to land on exactly zero

The monthly payment formula is textbook:

```
Payment = P × r × (1 + r)^n ÷ ((1 + r)^n − 1)
```

The test `100,000 at 6% over 30 years ≈ 599.55` passed on day one. The amortization **schedule** is where it breaks. Rounding each month to cents means that after 360 payments the balance is a few cents off. Depending on direction, the last row shows a tiny negative balance, or a loan that never quite finishes.

The tests that matter:

```ts
it("ends at exactly zero with no negative balances (100k / 6% / 30y)", ...)
it("sums principal to the loan amount", ...)
it("uses amount ÷ months when interest is 0%", ...)
```

That last one matters because the formula divides by zero at 0% interest. Interest-free financing is common, so this isn't a theoretical edge case.

👉 [Loan Calculator](https://calcdaily.app/finance/loan-calculator)

## 3. Debt payoff: randomised inputs, invariant checks

Snowball (smallest balance first) vs avalanche (highest rate first) is a month-by-month simulation across several debts. Hand-written cases weren't enough, so one test generates 40 random sets of 2–5 debts and runs every strategy (minimums only, snowball, avalanche, custom order). Each month it checks properties that must *always* hold:

- no balance ever goes negative
- no month spends more than your budget

All the money is in **integer cents**, so rounding can't push a balance to −0.01.

```ts
it("keeps invariants on randomised multi-debt inputs", ...)
it("flags when a minimum does not cover interest", ...)
```

The second test covers a debt whose payment is lower than its monthly interest (10,000 at 24% APR with 100/month, for example). That balance grows forever, so instead of simulating until it gives up, the function returns an `interest_not_covered` error and the page tells you why.

👉 [Debt Payoff Calculator](https://calcdaily.app/finance/debt-payoff-calculator)

## 4. Zakat: units are the whole problem

Zakat is 2.5% of wealth above a threshold (the *nisab*) set in gold or silver. The math is one multiplication. The units are not.

Nisab is traditionally quoted as 7.5 tola of gold or 52.5 tola of silver, and different scholars round it to 85 g / 595 g. Gold prices come per gram, per tola or per troy ounce depending on where you live. So the tests mostly check conversions:

```ts
it("7.5 tola = 87.48 g and 52.5 tola = 612.36 g", ...)
it("1 troy ounce = 31.1035 g within tolerance", ...)
it("85 g / 595 g option changes the nisab", ...)
```

So the calculator lets you choose the standard (tola-based, 85 g / 595 g, or your own figure) instead of silently picking one for you.

👉 [Zakat Calculator](https://calcdaily.app/finance/zakat-calculator)

## 5. Time duration: 22:00 to 06:00 is not −16 hours

```ts
it("22:00 to 06:00 overnight = 8 h 00 min", ...)
it("09:00 to 17:00 with 30 minute break = 7 h 30 min = 7.5", ...)
```

Night shifts are exactly who uses a shift-hours calculator, and a naive `end − start` gives them a negative number. When the end time is earlier than the start time, the calculator treats it as the next day.

All of it is done in integer minutes, and dates become `Date.UTC` day numbers, so a daylight-saving change in the user's timezone can't make a day 23 or 25 hours long.

👉 [Time Duration Calculator](https://calcdaily.app/date-time/time-duration-calculator)

## A bonus bug that wasn't math: `new Date()` in data

Not every bug was in a formula. My calculator catalog had entries like this:

```ts
addedAt: new Date().toISOString().slice(0, 10),
```

It looks harmless. But the catalog is evaluated at **build time**, so every deploy reset the "added" date for 30 tools to that day. That kept their "New" badge on forever, and it set the sitemap's `lastmod` to the build date for every URL. Google learns to ignore a `lastmod` that changes on every deploy, which is the opposite of what a new site needs. The fix was fixed dates, taken from each page's first git commit.

**Lesson: in a statically built site, `new Date()` in module scope means "the build time", not "today".**

## What I'd tell someone starting a calculator project

1. **Put formulas in pure functions and keep the UI dumb.** Everything else follows from that.
2. **Write the edge-case test before you look at the UI.** 0%, empty inputs, overnight, leap years, same date twice.
3. **For anything iterative, keep a slow, obviously correct version** and test the fast one against it.
4. **Show the formula and a worked example on the page.** Users trust a number more when they can check it, and it catches your own mistakes too.

CalcDaily is free, has no signup, and everything runs in your browser: [calcdaily.app](https://calcdaily.app). Which calculator should I build next? And if you find a number that looks wrong, I'd genuinely like to know.
