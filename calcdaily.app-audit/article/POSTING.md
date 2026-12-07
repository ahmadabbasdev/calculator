# Where and how to post the article

Article: `i-built-42-calculators.md` (about 1,400 words, 5 tool links in context + 2 homepage links)

## 1. dev.to (post here first; it's the original)
1. dev.to → **Create Post** → switch the editor to **Markdown** (Settings → Customization → Editor: "Basic markdown").
2. Paste the whole file, including the `---` block at the top. dev.to reads the title, tags, description and cover image from it.
3. Preview, then change `published: false` to `published: true` and publish.
4. Best time: Tuesday–Thursday morning US time.

## 2. Hashnode (same day or a few days later)
- Import or paste the Markdown.
- In post settings set **"Originally published at"** = your dev.to URL, so Google treats dev.to as the original and doesn't see duplicate content.

## 3. Indie Hackers (shorter version)
Don't paste the whole article. Indie Hackers readers want the builder story. Post in **Building in Public**:

> **Title:** I built 42 free calculators in 10 weeks: what testing the math taught me
>
> Body: the 2–3 paragraph intro + the "What I'd tell someone starting" list + a link to the full dev.to post + calcdaily.app.
> End with a question: "What would you want a calculator site to do that none do today?"

## 4. Share
- X/LinkedIn: one-line hook + dev.to link, e.g. *"A loan calculator's last payment has to land on exactly $0.00. Mine didn't at first, so here are 5 edge cases from building 42 calculators."*
- Reply to comments for the first few hours.

## Notes
- Every code snippet and test name in the article is real and taken from `src/lib/utils/*.test.ts`.
- Don't paste it into Medium as well as dev.to and Hashnode. Three copies is plenty, and more starts to look like spam.
