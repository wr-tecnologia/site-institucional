# Implementation Plan: New founder photo

Run `npm run photo:founder -- ~/Downloads/IMG_4675.JPG`; `src/content/site.ts` is unchanged (path only, fixed CSS frame); check screenshots at 390 and 1280 px; record the swap in `docs/decisions.md` (044, new size 760×880 ≈ 26 KB; cache: same filename, CloudFront is invalidated on deploy and the site is not live yet, so no browser holds the old file) and close the photo item in `docs/open-questions.md` if open. Constitution: no principle affected (static asset, no tracking, metadata stripped).
