# ezevillo.com

**English** · [Español](site.es.md)

Personal site of Ezequiel Villordo: [ezevillo.com](https://ezevillo.com).
Static HTML and CSS, self-hosted fonts and no runtime dependencies.
Requires Node.js 22 or later; CI uses Node.js 24.

```sh
npm run dev                 # http://127.0.0.1:4321
npm run check               # HTML, links, assets, domain and CSP
npm run cloudflare:check    # Package without publishing
npm run check:live          # Check the published sites
```

`public/` contains only the portfolio. Each project has its own subdomain,
repository and Cloudflare Worker. The old public URLs redirect to their
equivalent through `public/_redirects`. Project links are checked against
`config/sites.mjs`.

The site is bilingual: Spanish at `/` (`public/index.html`) and English at
`/en/` (`public/en/index.html`). Both pages are edited by hand, except for the Blog section. `npm run check`
verifies that they keep the same sections, projects and images, and that their
`hreflang` links, canonical URLs and the sitemap match `config/sites.mjs`.

## Blog

The blog lives at `/blog/` and `/en/blog/`. Each post is a folder in `content/blog/` with
`es.md`, `en.md` or both; if one language is missing, the post only appears in the other.
Each file starts with `title`, `slug`, `date`, `topic`, `summary`, `image` and `imageAlt`, and optionally `project`, `linkedin` and `x` for the links at the end.

With `draft: true`, the post shows up in `npm run dev` but is not published. To publish it,
remove that line and run `npm run blog`, which rebuilds `public/blog/`, `public/en/blog/`,
the sitemap and the Blog section of both home pages, with the three latest posts. Those
folders and whatever sits between the `blog:inicio` and `blog:fin` markers on the home
pages are not edited by hand. It needs `npm install`.

The contact card at the end of every blog page comes from the home page in its language: if it
changes there, run `npm run blog` again.

`date` is when the project was made and is shown as “Made on…”. A draft can still lack an
`image`.

The image is a 1200 × 630 PNG or JPG in `public/assets/blog/`; it shows in the list and as
the preview on LinkedIn and X. Editable sources are in `design/blog/` and are exported by
capturing their HTML at that size.

## Social cards and profile

The social cards are `public/assets/og-portfolio.png` and
`public/assets/og-portfolio-en.png` (1200 × 630), with editable sources in
`design/og.html` and `design/og-en.html`. To regenerate a PNG, capture its HTML at
1200 × 630 after the fonts have loaded. The tagline and the domain stay within
the central 630 × 630 so square thumbnails work. When the PNG changes, bump the
version in its `og:image` and `twitter:image` URLs to refresh social caches.

This repository is also the GitHub profile: `README.md` and `README.es.md` at the
root are what [github.com/EzeVillo](https://github.com/EzeVillo) shows. When a
project is added, update both pages and both READMEs; `npm run check` fails if
they don't list the same projects in the same order. The header and contact
images in `assets/` come from `design/github-profile/`, in both languages
(`?lang=es` and `?lang=en`).

`npm run cloudflare:config` generates `public/_headers` with each page's CSP and
its JSON-LD hash. `wrangler.jsonc` declares the production Custom Domain and a
separate preview. The workflow checks and publishes from `main` using the
Actions secrets. Changes that only touch the READMEs, `assets/` or `docs/` don't
redeploy the site; the READMEs and `assets/` are still checked.

See [Publishing and pending tasks](cloudflare-migration.md) (in Spanish).
Local commits don't publish anything or change DNS.
