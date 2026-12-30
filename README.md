# JIRO Restaurant München – landing page (mockup)

This is a one-page website for JIRO, a modern Asian fusion restaurant and cocktail bar at Alter Messeplatz 8, 80339 München. It is plain static HTML/CSS/JS, with no framework and no build step. It is in German and English (`?lang=en`).

## Structure
```
index.html       the whole page (German text in the HTML, English in data-en / data-en-alt / data-en-aria-label)
css/style.css    all styles (design tokens at the top in :root)
js/config.js     shared links: OpenTable, phone, e-mail
js/site.js       language switch, prices, dish card track, menu tabs, reviews slider, group form, nav, sticky bar
js/embers.js     the ember particles (canvas; runs only in the hero, fire and reservation sections)
js/motion-kit.js + lenis.min.js   smooth scroll and reveal animations
fonts/           Saira Condensed (headlines) + Satoshi (text), local woff2
img/             all images (WebP)
menu/            the 4 menu PDFs linked from the page
docs/FACTS.md    researched facts, menu, prices and reviews, with sources
docs/RESEARCH.md benchmark of 8 restaurant sites and the section-order reasoning
vercel.json      caching headers
```

## Run locally
```
python -m http.server 8000
```
Then open http://localhost:8000 (English: http://localhost:8000/?lang=en).

## Deploy on Vercel
1. Push this folder to a GitHub repository.
2. In Vercel, create a New Project and import the repository.
3. Choose Framework Preset "Other", leave the Build Command empty, and set the Output Directory to `.`.
4. Deploy.

## Before going live (to confirm with the restaurant)
- **Opening hours:** the closing times conflict between sources (23:00 or 23:30 Mon–Thu and on Sunday). They are marked `[zu bestätigen]`.
- **Impressum and Datenschutz:** these are drafts built from public data and must be completed and checked by the restaurant or a lawyer.
- **AI images:** `img/hero.webp`, `fire.webp`, `fire-wide.webp`, `bar.webp`, `reserve.webp` and `reserve-m.webp` are AI stand-ins based on the restaurant's real photos. All other images are their own photos.
- **Groups photo:** `img/groups.webp` shows recognisable guests, so the restaurant must confirm that it can be used.
- **Dish photos:** check that each photo shows the dish named on its card.
- **Group form:** it opens a prefilled e-mail (mailto). Connect it to a form service if the restaurant wants direct submissions.
- **Reviews:** the quotes are real (Google / OpenTable). Update the rating numbers (4.7 · 729 Google, 4.6 · 364 OpenTable) when needed.
