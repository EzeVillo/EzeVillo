import { readFile, readdir, rm, mkdir, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { marked } from 'marked';
import { siteURL, pages } from '../config/sites.mjs';

const content = new URL('../content/blog/', import.meta.url);
const publicDir = new URL('../public/', import.meta.url);

const text = {
  es: {
    home: '/', blog: '/blog/', lang: 'es-AR', locale: 'es_AR', content: 'contenido', skip: 'Ir al contenido', nav: 'Navegación principal', brand: 'ezevillo, inicio',
    switchLabel: 'English version',
    title: 'Blog · Ezequiel Villordo', heading: 'Blog',
    description: 'Posts y proyectos de Ezequiel Villordo.',
    empty: 'Todavía no hay posts publicados.', done: 'Hecho el', back: 'Todos los posts', all: 'Ver todos los posts', project: 'Ver el proyecto', linkedin: 'Comentar en LinkedIn', x: 'Comentar en X', more: 'Enlaces del post',
    footer: 'Siempre hay algo más para construir.',
  },
  en: {
    home: '/en/', blog: '/en/blog/', lang: 'en', locale: 'en_US', content: 'content', skip: 'Skip to content', nav: 'Main navigation', brand: 'ezevillo, home',
    switchLabel: 'Versión en español',
    title: 'Blog · Ezequiel Villordo', heading: 'Blog',
    description: 'Posts and projects by Ezequiel Villordo.',
    empty: 'No posts published yet.', done: 'Made on', back: 'All posts', all: 'See all posts', project: 'See the project', linkedin: 'Comment on LinkedIn', x: 'Comment on X', more: 'Post links',
    footer: "There's always something else to build.",
  },
};
const langs = Object.keys(text);
const other = { es: 'en', en: 'es' };
const escape = value => String(value).replace(/[&<>"]/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[char]);
const external = (url, label) => `<a class="text-link" href="${escape(url)}" target="_blank" rel="noopener noreferrer">${label}</a>`;

function parse(source, file) {
  const match = source.replaceAll('\r\n', '\n').match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!match) throw new Error(`${file}: faltan los datos del comienzo`);
  const data = Object.fromEntries(match[1].split('\n').filter(Boolean).map(line => {
    const at = line.indexOf(':');
    return [line.slice(0, at).trim(), line.slice(at + 1).trim()];
  }));
  for (const key of ['title', 'slug', 'date', 'topic', 'summary']) if (!data[key]) throw new Error(`${file}: falta «${key}»`);
  if (!/^[a-z0-9-]+$/.test(data.slug)) throw new Error(`${file}: slug inválido`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data.date)) throw new Error(`${file}: la fecha va como AAAA-MM-DD`);
  // La imagen se usa en la lista y como vista previa en las redes, que no muestran SVG y necesitan la URL completa.
  // Un borrador puede no tenerla todavía.
  const draft = data.draft === 'true';
  if ((data.image || !draft) && (!data.imageAlt || !/^\/assets\/[\w./-]+\.(?:png|jpg)$/.test(data.image))) throw new Error(`${file}: la imagen tiene que ser un PNG o JPG de /assets/, con su «imageAlt»`);
  return { ...data, draft, body: match[2] };
}

// Cada carpeta es un post, con es.md, en.md o los dos.
async function load(drafts) {
  const posts = [];
  for (const entry of await readdir(content, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const post = {};
    for (const lang of langs) {
      const file = `${entry.name}/${lang}.md`;
      const source = await readFile(new URL(file, content), 'utf8').catch(error => { if (error.code !== 'ENOENT') throw error; });
      if (source === undefined) continue;
      const version = parse(source, file);
      if (!version.draft || drafts) post[lang] = { ...version, path: `${text[lang].blog}${version.slug}/` };
    }
    if (Object.keys(post).length) posts.push(post);
  }
  return posts;
}

// El blog no repite Proyectos ni Sobre mí en el menú: desde acá, esos enlaces sacarían al lector de la página.
function layout({ lang, home, path, alternate, title, description, type, image, imageAlt, jsonLd, main }) {
  const t = text[lang];
  const alternates = alternate ? { [lang]: path, [other[lang]]: alternate } : {};
  const links = alternate ? [...langs.map(code => [code, alternates[code]]), ['x-default', alternates.en]].map(([code, href]) => `\n    <link rel="alternate" hreflang="${code}" href="${siteURL}${href}">`).join('') : '';
  return `<!doctype html>
<html lang="${t.lang}">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="theme-color" content="#f5f7fc">
    <title>${escape(title)}</title>
    <meta name="description" content="${escape(description)}">
    <link rel="canonical" href="${siteURL}${path}">${links}
    <link rel="alternate" type="application/rss+xml" title="${t.title}" href="${t.blog}rss.xml">
    <meta property="og:type" content="${type}">
    <meta property="og:locale" content="${t.locale}">
    <meta property="og:title" content="${escape(title)}">
    <meta property="og:description" content="${escape(description)}">
    <meta property="og:url" content="${siteURL}${path}">
    <meta property="og:site_name" content="ezevillo">
    ${image ? `<meta property="og:image" content="${image}">` : ''}${imageAlt ? `\n    <meta property="og:image:alt" content="${escape(imageAlt)}">` : ''}
    <meta name="twitter:card" content="summary_large_image">
    <link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
    <link rel="stylesheet" href="/styles.css">
    <link rel="stylesheet" href="/blog.css">
    <script type="application/ld+json">${JSON.stringify(jsonLd).replaceAll('<', '\\u003c')}</script>
  </head>
  <body>
    <a class="skip-link" href="#${t.content}">${t.skip}</a>
    <header class="site-header">
      <div class="container header-inner">
        <nav class="blog-path" aria-label="${t.nav}">
          <a class="brand" href="${t.home}" aria-label="${t.brand}">ezevillo<span class="brand-dot">.</span></a>
          <span aria-hidden="true">/</span>
          <a href="${t.blog}"${path === t.blog ? ' aria-current="page"' : ''}>${t.heading}</a>
        </nav>
        <a class="lang-switch" href="${alternate ?? text[other[lang]].blog}" hreflang="${other[lang]}" lang="${other[lang]}" aria-label="${t.switchLabel}">${other[lang].toUpperCase()}</a>
        ${home.contactLink}
      </div>
    </header>

    <main id="${t.content}" class="container">
${main}
    </main>

    ${home.contact}

    <footer class="container site-footer"><a class="brand" href="${t.home}">ezevillo<span class="brand-dot">.</span></a><p>${t.footer}</p><div><a href="${t.blog}rss.xml">RSS</a><a href="https://github.com/EzeVillo" target="_blank" rel="noopener noreferrer">GitHub</a><a href="https://www.linkedin.com/in/ezevillo/" target="_blank" rel="noopener noreferrer">LinkedIn</a></div></footer>
  </body>
</html>
`;
}

const formatDate = (date, lang) => new Intl.DateTimeFormat(text[lang].lang, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(date));
const meta = (post, lang) => `<p class="post-meta"><span>${escape(post.topic)}</span><span>${text[lang].done} <time datetime="${post.date}">${formatDate(post.date, lang)}</time></span></p>`;

function listPage(lang, posts, home) {
  const t = text[lang];
  const items = posts.map(({ [lang]: post }) => `        <li class="post-item">
          <div>
            ${meta(post, lang)}
            <h2><a href="${post.path}">${escape(post.title)}</a></h2>
            <p>${escape(post.summary)}</p>
          </div>
          ${post.image ? `<img class="post-cover" src="${post.image}" width="1200" height="630" alt="">` : ''}
        </li>`).join('\n');
  return layout({
    lang, home, path: t.blog, alternate: text[other[lang]].blog, title: t.title, description: t.description, type: 'website', image: home.image,
    jsonLd: { '@context': 'https://schema.org', '@type': 'Blog', name: t.title, url: siteURL + t.blog, inLanguage: lang },
    main: `      <div class="blog-intro">
        <h1>${t.heading}</h1>
      </div>
${items ? `      <ol class="post-list" role="list">\n${items}\n      </ol>` : `      <p class="post-empty">${t.empty}</p>`}`,
  });
}

function postPage(lang, versions, home) {
  const t = text[lang];
  const post = versions[lang];
  const links = [post.project && external(post.project, t.project), post.linkedin && external(post.linkedin, t.linkedin), post.x && external(post.x, t.x)].filter(Boolean).join('');
  // Las tablas anchas se desplazan dentro de su recuadro, sin mover la página.
  const body = marked.parse(post.body).replaceAll('<table>', '<div class="post-table" tabindex="0"><table>').replaceAll('</table>', '</table></div>').replaceAll('<pre>', '<pre tabindex="0">');
  return layout({
    lang, home, path: post.path, alternate: versions[other[lang]]?.path, title: `${post.title} · ezevillo`, description: post.summary, type: 'article', image: post.image && siteURL + post.image, imageAlt: post.imageAlt,
    jsonLd: { '@context': 'https://schema.org', '@type': 'BlogPosting', headline: post.title, description: post.summary, image: post.image && siteURL + post.image, inLanguage: lang, url: siteURL + post.path, author: { '@type': 'Person', name: 'Ezequiel Villordo', url: `${siteURL}/` } },
    main: `      <article class="post">
        <header>
          <a class="post-back" href="${t.blog}"><span aria-hidden="true">←</span> ${t.back}</a>
          <h1>${escape(post.title)}</h1>
          <p class="post-summary">${escape(post.summary)}</p>
          ${meta(post, lang)}
        </header>
        <div class="post-body">
${body}        </div>
        <footer>${links ? `<nav aria-label="${t.more}">${links}</nav>` : ''}<a class="post-back" href="${t.blog}"><span aria-hidden="true">←</span> ${t.back}</a></footer>
      </article>`,
  });
}

// Va al mediodía UTC: a medianoche, los lectores en Argentina mostrarían el día anterior.
const rssDate = date => new Date(`${date}T12:00:00Z`).toUTCString();

function rss(lang, posts) {
  const t = text[lang];
  const items = posts.map(({ [lang]: post }) => `    <item>
      <title>${escape(post.title)}</title>
      <link>${siteURL}${post.path}</link>
      <guid>${siteURL}${post.path}</guid>
      <pubDate>${rssDate(post.date)}</pubDate>
      <description>${escape(post.summary)}</description>
    </item>\n`).join('');
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>${t.title}</title>
    <link>${siteURL}${t.blog}</link>
    <description>${t.description}</description>
    <language>${lang}</language>
${items}  </channel>
</rss>
`;
}

function sitemap(groups) {
  const urls = groups.flatMap(group => {
    const both = group.es && group.en;
    const links = both ? [['es', group.es], ['en', group.en], ['x-default', group.en]].map(([code, path]) => `    <xhtml:link rel="alternate" hreflang="${code}" href="${siteURL}${path}"/>\n`).join('') : '';
    return langs.filter(lang => group[lang]).map(lang => `  <url>\n    <loc>${siteURL}${group[lang]}</loc>\n${links}  </url>\n`);
  });
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('')}</urlset>\n`;
}

// El blog repite la tarjeta de contacto de la portada y el enlace que baja hasta ella: se editan sólo allá.
function homeParts(html, lang) {
  const find = (pattern, name) => {
    const match = html.match(pattern);
    if (!match) throw new Error(`${text[lang].home}index.html: no se encontró ${name}`);
    return match.at(-1);
  };
  return {
    image: find(/<meta property="og:image" content="([^"]+)">/, 'og:image'),
    contactLink: find(/<a class="header-contact" href="#[^"]+">[^<]*<\/a>/, 'el enlace de contacto'),
    contact: find(/<section class="contact-section[\s\S]*?<\/section>/, 'la tarjeta de contacto'),
  };
}

const byDate = (posts, lang) => posts.filter(post => post[lang]).sort((a, b) => b[lang].date.localeCompare(a[lang].date));

const homeBlock = /(<!-- blog:inicio[^>]*-->\n)[\s\S]*?( *<!-- blog:fin -->)/;
const homePosts = 3;

function homeSection(lang, posts) {
  const t = text[lang];
  const items = posts.slice(0, homePosts).map(({ [lang]: post }) => `          <li class="post-card">
            ${post.image ? `<img class="post-cover" src="${post.image}" width="1200" height="630" alt="" loading="lazy">` : ''}
            ${meta(post, lang)}
            <h3><a href="${post.path}">${escape(post.title)}</a></h3>
          </li>`).join('\n');
  return `      <section class="blog-section container" id="blog" aria-labelledby="blog-title">
        <div class="section-heading"><h2 id="blog-title">${t.heading}</h2><a class="text-link" href="${t.blog}">${t.all}</a></div>
${items ? `        <ol class="post-cards" role="list">\n${items}\n        </ol>` : `        <p>${t.empty}</p>`}
      </section>
`;
}

// Devuelve las portadas con los últimos posts entre las marcas «blog:inicio» y «blog:fin». El resto se edita a mano.
export async function renderHomes({ drafts = false } = {}) {
  const posts = await load(drafts);
  const files = new Map();
  for (const lang of langs) {
    const path = `${text[lang].home}index.html`;
    const html = (await readFile(new URL(`.${path}`, publicDir), 'utf8')).replaceAll('\r\n', '\n');
    if (!homeBlock.test(html)) throw new Error(`${path}: faltan las marcas «blog:inicio» y «blog:fin»`);
    files.set(path, html.replace(homeBlock, (_, start, end) => start + homeSection(lang, byDate(posts, lang)) + end));
  }
  return files;
}

// Devuelve los archivos del blog por su ruta pública. Los borradores sólo entran con `drafts`.
export async function renderBlog({ drafts = false } = {}) {
  const posts = await load(drafts);
  const files = new Map();
  for (const lang of langs) {
    const html = await readFile(new URL(`.${text[lang].home}index.html`, publicDir), 'utf8');
    const home = homeParts(html.replaceAll('\r\n', '\n'), lang);
    const own = byDate(posts, lang);
    files.set(`${text[lang].blog}index.html`, listPage(lang, own, home));
    files.set(`${text[lang].blog}rss.xml`, rss(lang, own));
    for (const post of own) {
      const path = `${post[lang].path}index.html`;
      if (files.has(path)) throw new Error(`Dos posts usan la misma dirección: ${post[lang].path}`);
      files.set(path, postPage(lang, post, home));
    }
  }
  files.set('/sitemap.xml', sitemap([
    Object.fromEntries(pages.map(page => [page.hreflang, page.path])),
    Object.fromEntries(langs.map(lang => [lang, text[lang].blog])),
    ...posts.map(post => Object.fromEntries(langs.filter(lang => post[lang]).map(lang => [lang, post[lang].path]))),
  ]));
  return files;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const files = await renderBlog();
  const homes = await renderHomes();
  // Estas dos carpetas son sólo salida: se rehacen enteras para que no queden posts retirados.
  for (const lang of langs) await rm(new URL(`.${text[lang].blog}`, publicDir), { recursive: true, force: true });
  for (const [path, body] of [...files, ...homes]) {
    const file = fileURLToPath(new URL(`.${path}`, publicDir));
    await mkdir(dirname(file), { recursive: true });
    await writeFile(file, body);
  }
  console.log(`OK: blog generado, ${[...files.keys()].filter(path => path.endsWith('index.html')).length - langs.length} posts publicados.`);
}
