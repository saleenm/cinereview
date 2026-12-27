# CineReview Weekly Improvement Plan — 2026-12-27

Based on: `git log -10` (latest work 2026-12-21: poster-reel redesign, 3 locales ar/en/es), `app/[locale]/page.tsx`, `components/`, `lib/affiliates.ts`, `lib/site.ts`, `app/sitemap.ts`, `app/robots.ts`, `app/[locale]/layout.tsx`.

## 1. High Priority fixes

1. **Placeholder / duplicated AdSense slot IDs.** Slots like `1234567890`, `2345678901`, `3456789012`, `5678901234` are sequential dummies, and several are reused on different pages: `5678901234` is on streaming, top-rated, blog index and best-of; `1234567890` is on the movie page and the blog post; `2345678901` is on home and director; `7890123456` is on collection and actor. Google serves nothing or low-fill for invalid slots and may flag invalid traffic. Create real ad units in AdSense, one per placement, and replace the `slot=` props in `app/[locale]/page.tsx:190`, `movies/[slug]/page.tsx:243,281`, `blog/[slug]/page.tsx:162,192`, `top-rated`, `genre`, `actor`, `director`, `collection`, `streaming`, `blog`, `best-of`, `new`, `search` and `directors`. Better, put the IDs in one `lib/ad-slots.ts` file.
2. **Canonical/SITE_URL mismatch.** `lib/site.ts` defaults to `https://cinereview.saleenm.workers.dev`, but the site you track is `cinereview-mu.vercel.app`. The latest commits also mention a Cloudflare deploy. If `NEXT_PUBLIC_SITE_URL` isn't set in every build environment, canonicals, hreflang, sitemap and JSON-LD point at the wrong host. Set it in Vercel and Cloudflare and pick one canonical host. Confirm with `curl -s <site>/ar | grep canonical`.
3. **Sitemap/index recovery.** The 2026-08-23 report showed the sitemap stuck at about 8.9k against a much larger baseline, with a likely data-source cap. Today's `app/sitemap.ts` fetches all locale slugs. Verify the current URL count, then check the Search Console "Crawled, not indexed" count. Also check that `getIndexableSlugs` has no `limit`.
4. **Duplicate WebSite JSON-LD on the home page.** `app/[locale]/layout.tsx` (head) emits a WebSite schema, and `page.tsx` emits three more: `SiteJsonLd` (WebSite + Organization) and an inline `websiteSchema`. Remove the inline one at `page.tsx:~125` and the layout one, and keep `SiteJsonLd`. Fix the `SiteJsonLd` `sameAs: [SITE_URL]` entry, which points to itself, by replacing it with real social profiles or removing it.
5. **Home page does `getMovies()` (full catalogue) just to count genres and slice the latest 18** (`page.tsx:~104,160`). Replace with a count query or limited query to cut build/ISR time and memory.
6. **`new Date()` in a statically rendered page** (`page.tsx` film-of-day date line) can show a stale date or cause a hydration mismatch. Compute it server-side with the same value as `getMovieOfTheDay()`, or set `revalidate = 3600`.

## 2. Revenue opportunities

**AdSense**
- Fix slot IDs (above). This is the biggest revenue unlock.
- `components/AdUnit.tsx`: add `min-height` (for example 90px mobile / 250px rectangle) to stop layout shift (CLS), and lazy-load below-the-fold units with an IntersectionObserver before calling `push({})`.
- Add a consent banner (EU/UK/Spain visitors): `layout.tsx` loads `adsbygoogle.js` unconditionally. Use Google's Funding Choices CMP (free in AdSense) for GDPR/TCF. Without it, EEA ad serving is restricted.
- Only the home page has one ad above the blog section. Add an in-feed unit between the "Just added" rail and the mood/genre section (`page.tsx` ~line 150), and one after each movie's review section.
- `public/ads.txt` is fine. Re-check it after any account change.

**Streaming affiliates**
- `components/WhereToWatch.tsx` is not rendered anywhere (only the `/streaming` page and `MovieSidebar` use the affiliate lists). Place it in `movies/[slug]/page.tsx` below `MovieHero`, which is the highest-intent spot. Fix the stray `ms-7` that was left for a removed icon.
- Only Amazon Prime has real tracking (`tag=cinereview-20`). Netflix, Disney+, Apple, Shahid and MUBI are plain search links with UTM only. Apply to the programs that pay: Apple TV (via Apple Services Performance Partners), MUBI (impact.com), Amazon Prime free-trial links, and JustWatch partner. Fill `AFFILIATE_IDS.justwatch` in `lib/affiliates.ts`. The MUBI ternary there has identical branches, so simplify it.
- Add "Buy / rent" and "Blu-ray" affiliate buttons into `MovieHero` (Blu-ray exists in `MovieSidebar` only).

**VPN**
- `VPNBanner` appears on home, streaming, top-rated, blog and genre pages. Add it to the movie page near the Where-to-Watch block with copy tied to geo-blocked catalogues. Keep the disclosure. In Arabic, keep the wording factual, since VPN claims are regulated in some Gulf countries. A/B test `compact` vs `banner` through UTM `utm_content`.
- Add a second offer (Surfshark or ExpressVPN) to `VPN_OFFERS` and rotate by locale.

## 3. SEO actions

1. Add `generateMetadata` titles with year and top keywords to `/top-rated`, `/best-of/[year]` and genre pages. Use patterns like "Best <genre> films (<year>) — ratings and where to watch" in all 3 locales.
2. `app/[locale]/page.tsx` has a single `<h1>` inside the client component `FilmReel`, so check that it's present in server-rendered HTML. Because it is generic ("your guide to what to watch tonight"), consider adding a keyword-rich subheading.
3. Add `Movie` plus `AggregateRating` and `Review` JSON-LD on movie pages (verify it exists in `movies/[slug]/page.tsx`) and `Person` on actor/director pages. Add `BreadcrumbList` to genre, best-of and blog pages (`components/BreadcrumbJsonLd.tsx` exists).
4. Spanish has no hreflang-targeted content strategy in the sitemap or blog. If `es` pages are thin or machine-translated, consider `noindex` until they are real, as was done for the other locales.
5. Alt text: `MovieCard` images use `alt=""` and the film-of-day image does too. The titles are visible text, so this is acceptable, but add `alt` text on the film-of-day backdrop and on the hero poster on movie pages for image search.
6. Internal linking: from each movie page link to "more by director", "more in genre" and the best-of-year page. Add "related films" links server-rendered (not only in carousels).
7. Re-run the weekly Search Console review and compare with `seo-reports/2026-08-23.md`. There are no reports since August, so restart the cadence.

## 4. Mobile improvements

1. `FilmReel.tsx`: it attaches an IntersectionObserver with `rootMargin: '0px -49.5% 0px -49.5%'` and calls `scrollLeft` on mount, so the first paint is at scroll 0 and then jumps. Hide the strip until positioned (a `visibility` toggle), or use CSS `scroll-snap` with `scroll-start`. Check for a visible jump on slow phones.
2. `FilmReel` min-heights (`min-h-[12.5rem]`) reserve space, but long Arabic titles at `clamp(3rem,13vw,6rem)` may wrap to three lines and overflow. Add `text-balance` and `line-clamp-2`/smaller clamp for `ar`.
3. `Rail.tsx`: the previous/next buttons are hidden below `md`, which is right for touch. Add a faint edge fade or a partial next-card peek to signal horizontal scroll. The `.rail > *` basis of `clamp(8.6rem,38vw,11.5rem)` already shows a peek, so just keep it.
4. `MovieCard.tsx`: `sizes="(max-width: 640px) 45vw, 190px"` is fine, but the card basis is 38vw on phones, so tighten to `38vw` to save bytes.
5. Ad placement on phones: use `format="auto"` (responsive) rather than `horizontal` for in-content slots on small screens, and keep ads out of the first viewport.
6. Touch targets: links such as the genre list use `py-1.5` with huge type (fine). Check the 44px minimum on `UserMenu`, `ShareButton` and footer links.
7. Add a PWA install prompt: `public/manifest.json` and `sw.js` exist, but `sw.js` caching strategy should be reviewed so it does not serve stale HTML after deploys. Add a version bump to the cache name.
8. Run Lighthouse mobile on `/ar`, `/ar/movies/<slug>` and `/ar/top-rated`. Target LCP under 2.5s (reel backdrop uses `priority`), CLS under 0.1 (ads are the likely cause), and INP.

## Suggested order this week
1. Real AdSense slot IDs + AdUnit min-height (revenue + CLS)
2. Confirm SITE_URL / canonical host in production
3. Render `WhereToWatch` on movie pages + extra affiliate programs
4. De-duplicate home JSON-LD
5. Consent banner for EEA traffic
6. Sitemap count check against Search Console
