import { readFile, readdir, access } from 'node:fs/promises';
import { relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { pages, projects, siteURL } from '../config/sites.mjs';
import { renderBlog, renderHomes } from './blog.mjs';

const root = fileURLToPath(new URL('../public/', import.meta.url));
const css = await readFile(resolve(root, 'styles.css'), 'utf8');
const headers = await readFile(new URL('../public/_headers', import.meta.url), 'utf8');
const sitemap = await readFile(resolve(root, 'sitemap.xml'), 'utf8');
const assets = new Set([...css.matchAll(/url\(['"]?(\/[^'"\)]+)['"]?\)/g)].map(match => match[1]));
const structure = [];
const repoRoot = fileURLToPath(new URL('../', import.meta.url));
// Repositorios y sitios de los proyectos, en orden de aparición y sin repetir.
const projectRepos = text => [...new Set([...text.matchAll(/href="https:\/\/github\.com\/EzeVillo\/([\w.-]+)|\]\(https:\/\/github\.com\/EzeVillo\/([\w.-]+)/g)].map(match => match[1] ?? match[2]))];
const projectSites = text => [...new Set([...text.matchAll(/(?:href="|\]\()(https:\/\/(?:[\w-]+\.ezevillo\.com|x\.com)\/[^")]*)/g)].map(match => match[1]))].sort();

for (const { path, lang, hreflang, readme } of pages) {
  const name = `${path}index.html`;
  const html = await readFile(resolve(root, '.' + name), 'utf8');
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
  assert.equal(new Set(ids).size, ids.length, `${name}: IDs duplicados en el HTML`);
  assert.equal((html.match(/<h1\b/g) || []).length, 1, `${name}: la página necesita un único h1`);

  for (const match of html.matchAll(/\bhref="#([^"]+)"/g)) {
    assert.ok(ids.includes(match[1]), `${name}: ancla sin destino: #${match[1]}`);
  }
  for (const match of html.matchAll(/\baria-(?:controls|labelledby)="([^"]+)"/g)) {
    for (const id of match[1].split(' ')) assert.ok(ids.includes(id), `${name}: referencia ARIA sin destino: ${id}`);
  }
  for (const match of html.matchAll(/\b(?:src|href|poster)="(\/[^"#]*)"/g)) assets.add(match[1].split('?')[0]);

  const jsonLd = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
  const profile = JSON.parse(jsonLd);
  assert.equal(profile['@type'], 'ProfilePage', `${name}: metadatos de perfil inválidos`);
  assert.equal(profile.url, siteURL + path, `${name}: URL del perfil`);
  assert.equal(profile.inLanguage, hreflang, `${name}: idioma del perfil`);
  const jsonLdHash = createHash('sha256').update(jsonLd.replaceAll('\r\n', '\n')).digest('base64');
  assert.ok(headers.includes(`'sha256-${jsonLdHash}'`), 'Ejecutar npm run cloudflare:config para actualizar la CSP');

  assert.ok(html.includes(`<html lang="${lang}">`), `${name}: idioma de la página`);
  assert.ok(html.includes(`<link rel="canonical" href="${siteURL}${path}">`), `${name}: URL canónica`);
  assert.ok(html.includes(`<meta property="og:url" content="${siteURL}${path}">`), `${name}: og:url`);
  for (const other of pages) {
    assert.ok(html.includes(`<link rel="alternate" hreflang="${other.hreflang}" href="${siteURL}${other.path}">`), `${name}: falta hreflang ${other.hreflang}`);
    assert.ok(sitemap.includes(`hreflang="${other.hreflang}" href="${siteURL}${other.path}"`), `sitemap.xml: falta hreflang ${other.hreflang}`);
    if (other !== pages.find(page => page.path === path)) {
      assert.match(html, new RegExp(`<a class="lang-switch" href="${other.path}" hreflang="${other.hreflang}"`), `${name}: falta el enlace a ${other.path}`);
    }
  }
  assert.ok(sitemap.includes(`<loc>${siteURL}${path}</loc>`), `sitemap.xml: falta ${path}`);

  for (const { url, link = url, enLink = url } of projects) {
    const expected = hreflang === 'en' ? enLink : link;
    assert.ok(html.includes(`href="${expected}"`), `${name}: falta el enlace al proyecto: ${expected}`);
  }
  // El README del perfil de GitHub tiene que mostrar los mismos proyectos que la página de su idioma.
  const readmeText = await readFile(resolve(repoRoot, readme), 'utf8');
  assert.ok(projectRepos(html).length > 0, `${name}: no se encontraron repositorios de proyectos`);
  assert.deepEqual(projectRepos(readmeText), projectRepos(html), `${readme} no lista los mismos repositorios, en el mismo orden, que ${name}`);
  assert.deepEqual(projectSites(readmeText), projectSites(html), `${readme} no enlaza a los mismos sitios que ${name}`);
  for (const match of readmeText.matchAll(/\b(?:src|href)="(?!https?:|#)([^"]+)"/g)) await access(resolve(repoRoot, match[1]));
  // Las versiones tienen que mostrar lo mismo: mismas imágenes, videos, proyectos y secciones.
  // La sección del blog se genera, y sus posts pueden variar si alguno sale en un solo idioma.
  structure.push({
    name,
    shape: [...html.replace(/<!-- blog:inicio[\s\S]*?<!-- blog:fin -->/, '').matchAll(/<(article|section|img|video|figure|h[1-3])\b[^>]*>/g)]
      .map(([tag, name]) => [name, name === 'section' ? '' : tag.match(/\bid="([^"]+)"/)?.[1] ?? '', (tag.match(/\bsrc="([^"]+)"/)?.[1] ?? '').replace(/-(?:es|en)\.mp4(?=$|\?)/, '.mp4')].join(' ').trim()).join('\n'),
  });
}
for (const { name, shape } of structure.slice(1)) {
  assert.equal(shape, structure[0].shape, `${name} no tiene la misma estructura que ${structure[0].name}`);
}
// Lo publicado tiene que salir de content/blog, y los borradores no pueden quedar en public/.
const blog = await renderBlog();
for (const [path, body] of [...blog, ...await renderHomes()]) {
  const file = await readFile(resolve(root, '.' + path), 'utf8').catch(() => '');
  assert.equal(file.replaceAll('\r\n', '\n'), body, `${path}: ejecutar npm run blog`);
}
for (const folder of ['blog', 'en/blog']) {
  for (const entry of await readdir(resolve(root, folder), { recursive: true, withFileTypes: true })) {
    if (!entry.isFile()) continue;
    const path = '/' + relative(root, resolve(entry.parentPath, entry.name)).replaceAll('\\', '/');
    assert.ok(blog.has(path), `${path}: sobra en public/, ejecutar npm run blog`);
  }
}
// Los borradores también se revisan, para que publicar uno no traiga sorpresas.
const drafts = await renderBlog({ drafts: true });
for (const [path, html] of drafts) {
  if (!path.endsWith('.html')) continue;
  assert.equal((html.match(/<h1\b/g) || []).length, 1, `${path}: el título ya es el h1; en el texto usar ## y ###`);
  // Sólo un borrador puede no tener imagen; de eso se ocupa blog.mjs.
  const image = html.match(/<meta property="og:image" content="https:\/\/ezevillo\.com([^"?]+)/);
  if (image) assets.add(image[1]);
  for (const match of html.matchAll(/\b(?:src|href|poster)="(\/[^"#?]*)/g)) {
    if (!drafts.has(match[1].endsWith('/') ? `${match[1]}index.html` : match[1])) assets.add(match[1]);
  }
}
for (const asset of assets) await access(resolve(root, '.' + (asset.endsWith('/') ? asset + 'index.html' : asset)));
console.log(`OK: ${pages.length} páginas, ${assets.size} assets locales, anclas, referencias ARIA, hreflang, metadatos y README del perfil.`);
