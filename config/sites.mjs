export const siteURL = 'https://ezevillo.com';
// Páginas del portfolio: español en la raíz e inglés en /en/. `readme` es el README del perfil de GitHub en ese idioma.
export const pages = [
  { path: '/', lang: 'es-AR', hreflang: 'es', readme: 'README.es.md' },
  { path: '/en/', lang: 'en', hreflang: 'en', readme: 'README.md' },
];
// `link` es el enlace de la página en español y `enLink` el de la página en inglés; si faltan, se usa `url`.
export const projects = [
  { url: 'https://ibit.ezevillo.com/', pages: ['ar/', 'average-cost/', 'price-target/', 'ar/precio-promedio/', 'ar/precio-objetivo/'] },
  { url: 'https://git-review.ezevillo.com/', pages: ['guides/review-pull-requests-locally/', 'es/guias/revisar-pull-requests-localmente/'] },
  { url: 'https://villotty.ezevillo.com/', pages: ['es/'], link: 'https://villotty.ezevillo.com/es/' },
  { url: 'https://truco.ezevillo.com/', pages: ['reglas'] },
];
