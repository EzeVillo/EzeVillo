import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { pages, projects, siteURL } from '../config/sites.mjs';
import { renderBlog } from './blog.mjs';

const blogPages = [...(await renderBlog()).keys()].filter(path => path.endsWith('/index.html')).map(path => path.slice(1, -'index.html'.length));
let checked = 0;
async function get(url) {
  checked++;
  return fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(20_000) });
}
async function page(url) {
  const response = await get(url);
  assert.equal(response.status, 200, `${url}: HTTP ${response.status}`);
  const html = await response.text();
  assert.match(html, /<title>[^<]+<\/title>/, `${url}: falta el título`);
  const canonical = html.match(/<link\b[^>]*\brel="canonical"[^>]*>/i)?.[0]
    .match(/\bhref="([^"]+)"/i)?.[1];
  assert.equal(canonical, url, `${url}: URL canónica`);
  assert.doesNotMatch(response.headers.get('x-robots-tag') ?? '', /\bnoindex\b/i);
  const origin = new URL(url).origin;
  const base = new URL(html.match(/<base\b[^>]*href="([^"]+)"/)?.[1] || url, url);
  const assets = new Set([...html.matchAll(/\b(?:src|href)="([^"#]+)"/g)]
    .map(match => new URL(match[1], base))
    .filter(asset => asset.origin === origin && /\.(?:m?js|css|png|webp|svg|woff2?)(?:$|\?)/.test(asset.pathname))
    .map(asset => asset.href));
  await Promise.all([...assets].map(async asset => {
    const result = await get(asset);
    assert.equal(result.status, 200, `${asset}: asset HTTP ${result.status}`);
    assert.ok(!result.headers.get('content-type')?.includes('text/html'), `${asset}: devolvió HTML`);
    await result.arrayBuffer();
  }));
  // Sin respuestas parciales, los videos se ven pero no se pueden adelantar.
  const videos = origin === siteURL ? [...html.matchAll(/<video\b[^>]*\bsrc="([^"]+)"/g)].map(match => new URL(match[1], base).href) : [];
  await Promise.all(videos.map(async video => {
    checked++;
    const result = await fetch(video, { headers: { Range: 'bytes=100-199' }, signal: AbortSignal.timeout(20_000) });
    assert.equal(result.status, 206, `${video}: no se puede adelantar, HTTP ${result.status}`);
    assert.equal((await result.arrayBuffer()).byteLength, 100, `${video}: tamaño del tramo`);
  }));
  console.log(`OK ${url}: ${assets.size} assets, ${videos.length} videos`);
}
for (const site of [{ url: `${siteURL}/`, pages: [...pages.map(({ path }) => path.slice(1)).filter(Boolean), ...blogPages] }, ...projects]) {
  const pages = ['', ...site.pages].map(path => new URL(path, site.url).href);
  await Promise.all(pages.map(page));
  const robots = await get(new URL('/robots.txt', site.url));
  assert.equal(robots.status, 200, `${site.url}: robots.txt`);
  const sitemaps = [...(await robots.text()).matchAll(/^Sitemap:\s*(\S+)/gm)].map(match => new URL(match[1]));
  assert.ok(sitemaps.length, `${site.url}: falta sitemap`);
  const locations = [];
  for (const sitemap of sitemaps) {
    assert.equal(sitemap.origin, new URL(site.url).origin);
    const response = await get(sitemap);
    assert.equal(response.status, 200, sitemap.href);
    locations.push(...Array.from((await response.text()).matchAll(/<loc>([^<]+)<\/loc>/g), match => match[1]));
  }
  assert.deepEqual(locations.sort(), pages.sort(), `${site.url}: URLs del sitemap`);
}
const redirects = await readFile(new URL('../public/_redirects', import.meta.url), 'utf8');
await Promise.all(redirects.split(/\r?\n/).filter(line => line && !line.startsWith('#')).map(async line => {
  const [path, destination, status] = line.split(/\s+/);
  const url = new URL(path, siteURL);
  const response = await get(url);
  assert.equal(response.status, Number(status), `${url}: estado de la redirección`);
  assert.equal(response.headers.get('location'), destination, `${url}: destino de la redirección`);
}));

for (const protocol of ['http:', 'https:']) {
  const alias = new URL('/robots.txt?check=www', siteURL);
  alias.hostname = `www.${alias.hostname}`;
  alias.protocol = protocol;
  const response = await get(alias);
  assert.equal(response.status, 301, `${alias}: estado de la redirección`);
  assert.equal(response.headers.get('location'), `${siteURL}/robots.txt?check=www`);
}
console.log(`OK: ${checked} solicitudes en los cuatro dominios.`);
