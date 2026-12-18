# Portfolio

[English](README.md) · **Español**

Sitio personal de Ezequiel Villordo: [ezevillo.com](https://ezevillo.com).
HTML y CSS estáticos, fuentes locales y sin dependencias de runtime.
Requiere Node.js 22 o superior; CI usa Node.js 24.

```sh
npm run dev                 # http://127.0.0.1:4321
npm run check               # HTML, enlaces, assets, dominio y CSP
npm run cloudflare:check    # Empaquetar sin publicar
npm run check:live          # Verificar los sitios publicados
```

`public/` contiene únicamente el portfolio. Cada proyecto tiene su propio
subdominio, repositorio y Worker de Cloudflare. Las antiguas URLs públicas
redirigen a su equivalente mediante `public/_redirects`. Los enlaces de los
proyectos se verifican contra `config/sites.mjs`.

El sitio es bilingüe: español en `/` (`public/index.html`) e inglés en `/en/`
(`public/en/index.html`). Las dos páginas se editan a mano. `npm run check`
verifica que mantengan las mismas secciones, proyectos e imágenes, y que sus
`hreflang`, URLs canónicas y el sitemap coincidan con `config/sites.mjs`.

Las portadas sociales están en `public/assets/og-portfolio.png` y
`public/assets/og-portfolio-en.png` (1200 × 630), con fuentes editables en
`design/og.html` y `design/og-en.html`. Para regenerar un PNG, capturar su HTML a 1200 × 630
después de cargar las fuentes. La frase y el dominio quedan dentro de los 630 × 630
centrales para admitir miniaturas cuadradas. Al cambiar el PNG, actualizar la
versión de su URL en `og:image` y `twitter:image` para renovar las cachés sociales.
Las imágenes del README del perfil de GitHub
([EzeVillo/EzeVillo](https://github.com/EzeVillo/EzeVillo)) salen de
`design/github-profile/`, en los dos idiomas (`?lang=es` y `?lang=en`).

`npm run cloudflare:config` genera `public/_headers` con la CSP de cada página y su
hash JSON-LD.
`wrangler.jsonc` declara el Custom Domain de producción y un preview independiente.
El workflow verifica y publica desde `main` con secretos de Actions configurados.

Ver [Publicación y pendientes](docs/cloudflare-migration.md). Los commits locales
no publican ni modifican DNS.
