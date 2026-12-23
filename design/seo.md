# How search and AI answers describe Jeremy Zay

Written December 23, 2026. Every rule about Google, OpenAI, Anthropic, Perplexity, Apple and
Cloudflare below comes from that company's own pages, read that day and listed at the end.

## The short version

Google says its AI answers work from pages in its normal search index and are checked against "a range
of reliable sources". So the way to be described well is to state specific, true things in plain text, to
state the same things everywhere, and to have other sites confirm them. A page calling you brilliant gives
an answer nothing to use. "97% molecular validity and a best docking score of -8.94 kcal/mol on p53" does.

Two things hold you back today. The site contradicts your résumé, and almost nobody else's page mentions
you. The code in this change fixes neither: it makes the site easier to read correctly. The lists below
are the part that counts.

## What changed in the code

- **One address per page.** `www.jeremyzay.com`, `?theme=wood` and `/contact/` all answer with the same
  pages. Each public page now names its `https://jeremyzay.com/...` address as the canonical one.
- **Structured data**, all from `app/seo.py`. `/me` is marked as the profile page of one person, with your
  GitHub and LinkedIn. Works, posters and posts name that same person as author. Co-authors on the posters
  and the eQoScan team are named too, because those pages name them. There are no ratings or prices.
  Google says structured data is not required for AI answers, so treat this as tidiness, not a lever.
- **Link previews** on every public page. Before, only the homepage, Contact and Feint had them.
- **`/sitemap.xml`**, built from the public pages, the posts, the résumé and the poster PDFs. It leaves out
  the admin, `/me/story`, signup and share pages, the Clash scoreboard and `/moinllm`, which nothing links to.
  It also leaves out `/ear/`, `/cue` and `/deltalab/`, which are separate servers. The first two returned
  502 when I checked.
- **`/robots.txt`**, which points to the sitemap. Cloudflare adds its rules in front of a site's own file,
  so the sitemap line should show up as soon as this deploys, whatever you decide about Cloudflare.
- **The fallback homepage description** no longer calls you an undergraduate. The live one is set in the
  admin (see step 3).

**No `/llms.txt`.** Google's guide says Google Search ignores these files. None of the OpenAI, Anthropic or
Perplexity crawler pages I read asks site owners for one. Ahrefs, an SEO company that sells to this market,
checked 137,000 domains and found that 97% of the files got no requests at all in May 2026.

Feint's pages are unchanged. They already had a canonical address and previews, and their tests forbid any
`<script>` tag, which is how structured data is written.

## What only you can do, most valuable first

1. **Google Search Console.** Verify `jeremyzay.com` at search.google.com/search-console, as a domain
   property so `www` is covered. Then:
   - Submit `https://jeremyzay.com/sitemap.xml`.
   - In Settings, find the Search generative AI control and check that the site is included. Google requires
     this for AI Overviews and AI Mode.
   - Once the new `/me` is live, inspect `https://jeremyzay.com/me` and press Request indexing. Do the same
     for `/` and `/resume`.
2. **Make your profiles agree with the résumé.**
   - GitHub: the bio says "Computer Science major at Wesleyan University", which is out of date, and the
     website field is empty. Put `https://jeremyzay.com` there. Give `zaychess`, `zaychess-engine`,
     `polydiff` and `guided-target` a one-line description each, and pin them.
   - LinkedIn: I can't read it without signing in. Check the degrees, the dates, 3.74, -8.94, and that the
     website link is there.
   - The App Store lists you as "Jeremy Theodore Zay" and the posters as "Jeremy T. Zay". Linking your App
     Store developer page from `/me` would connect the names.
3. **Change the homepage description** in `/admin/settings`. The live one says "I'm a SWE Intern at
   Chatham", and that ended in August. Suggested text:
   > Jeremy Zay is a software engineer and machine learning researcher. He founded Sonar, an iOS podcast app, and trains diffusion models that design molecules in Wesleyan's Thayer Lab.
4. **Put your name on your own products.** I found no mention of you on the front pages of sonar.show,
   iblinked.app or karchive.dad. Add "Made by Jeremy Zay" with a link to `https://jeremyzay.com/me`.
   KArchive's page title is still "frontend".
5. **Ask for mentions you have earned.** Google warns against seeking "inauthentic mentions", so only
   pages where you belong:
   - The Thayer Lab people page. It doesn't list you, and it looks years out of date. Ask Professor Thayer.
   - Wesleyan: any page listing SCIC tutors, 2026 honors, or recipients of the fellowships behind your $25K+.
   - The MERCURY 2024 and ACS meeting programs, for the posters. UC Merced's MERCURY 2024 program is
     online, but its server refused my request, so check whether you are in it.
   - WesHack's winners page or Devpost, for eQoScan. My search found nothing.
6. **Decide about Cloudflare** (next section).
7. **Redirect `www` to the bare domain**, with a Cloudflare redirect rule or in nginx. The canonical tags
   already cover this, but Google treats a redirect as a strong signal too.

## The Cloudflare decision

Cloudflare is telling AI training crawlers to stay out. Most of what you care about is unaffected:

| Where you'd be described | What controls it | Today |
|---|---|---|
| Google Search, AI Overviews, AI Mode | Googlebot, and the Search Console control | Allowed by robots.txt |
| Gemini app and other Google AI outside Search | Google-Extended | **Blocked**, for training and for live lookups |
| ChatGPT search | OAI-SearchBot | Allowed |
| Perplexity | PerplexityBot | Allowed |
| Claude's web search | Claude-SearchBot, Claude-User | Allowed |
| Siri, Spotlight | Applebot | Allowed |
| Future OpenAI, Anthropic and Apple models | GPTBot, ClaudeBot, Applebot-Extended | Blocked |
| Datasets built from Common Crawl | CCBot | Blocked |

Blocking Google-Extended does not hurt your Google ranking. The real cost is Gemini, which can't look your
site up, plus future models that won't have learned from it. "Allowed" means robots.txt permits it. Cloudflare
can also block a crawler outright, and AI Crawl Control in the dashboard shows whether it does.

**To open it up:** in the Cloudflare dashboard, go to Security > Settings, filter by Bot traffic and open
"AI Crawler and Agent access policies". Set Search, Agent and Training to Allow. Cloudflare then has nothing
to add and serves the site's own file. Reload `https://jeremyzay.com/robots.txt` to check. Your account may
still show the older "managed robots.txt" switch, and in that case turn it off.

**The trade-off:** anything public here, including your writing and photos, could be used to train models,
and you can't take that back later. Google-Extended covers training and live lookups together, so you
can't allow one without the other.

**My recommendation:** allow it. This site exists so that people can find out about you. If you want Gemini
but not the rest, use the steps above and add `Disallow` rules for the others to `robots()` in `app/seo.py`.

## How to measure it

- Take a baseline before this deploys. In a signed-out window, ask Google, AI Mode, Gemini, ChatGPT and
  Perplexity "Who is Jeremy Zay?" and "Jeremy Zay Wesleyan". Save the answers and the pages they cite. Repeat
  monthly and count which facts are right, wrong or missing.
- In Search Console, open Performance and filter queries containing "zay". Watch impressions, clicks and
  which page is shown. The Generative AI performance report covers AI Overviews and AI Mode.
- If a Google AI answer gets you wrong, use the Feedback link under it. If the source is your own page, fix it.
- When you change structured data, run the page through Google's Rich Results Test.

## What nobody can control

- Whether an AI answer appears, what it says, and which adjectives it picks. Answers vary between runs.
- Whether Google indexes a page. Google says neither a sitemap nor an indexing request guarantees it.
- Whether you get a knowledge panel. Google generates those itself. You can claim one if it appears.
- How fast models forget old facts. Anything learned in training stays until the next model.

## Keeping it right

- When the résumé changes, change `/me`, LinkedIn and GitHub the same day.
- `PERSON` in `app/seo.py` may only say what `/me` shows. `tests/test_seo.py` checks this, and also fails if a
  new public page is missing from the list there.
- Give every post a `date:` line. Without one, a post shows its file's date, which changes when the file does.

## Sources

Google:
[optimizing for generative AI features](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide),
[attribution and factuality](https://developers.google.com/search/docs/fundamentals/gen-ai-attribution-factuality),
[generative AI controls](https://developers.google.com/search/docs/fundamentals/gen-ai-controls),
[Google-Extended](https://developers.google.com/crawling/docs/google-extended),
[common crawlers](https://developers.google.com/search/docs/crawling-indexing/google-common-crawlers),
[canonical URLs](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls),
[sitemaps](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap),
[structured data policies](https://developers.google.com/search/docs/appearance/structured-data/sd-policies),
[profile page](https://developers.google.com/search/docs/appearance/structured-data/profile-page),
[article](https://developers.google.com/search/docs/appearance/structured-data/article),
[software app](https://developers.google.com/search/docs/appearance/structured-data/software-app),
[site names](https://developers.google.com/search/docs/appearance/site-names),
[Search Console start](https://developers.google.com/search/docs/monitor-debug/search-console-start),
[URL Inspection](https://support.google.com/webmasters/answer/9012289),
[knowledge panels](https://support.google.com/knowledgepanel/answer/9163198).

Others:
[OpenAI crawlers](https://developers.openai.com/api/docs/bots),
[Anthropic crawlers](https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler),
[Perplexity crawlers](https://docs.perplexity.ai/guides/bots),
[Applebot](https://support.apple.com/en-us/119829),
[Cloudflare robots.txt setting](https://developers.cloudflare.com/bots/additional-configurations/managed-robots-txt/),
[Cloudflare AI crawler policies](https://developers.cloudflare.com/bots/additional-configurations/block-ai-bots/),
[Ahrefs' llms.txt study](https://ahrefs.com/blog/llmstxt-study/).
