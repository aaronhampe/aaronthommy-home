import assert from 'node:assert/strict';

const base = new URL(process.env.SMOKE_BASE_URL || 'http://127.0.0.1:3102');
const local = ['localhost', '127.0.0.1'].includes(base.hostname);
const routes = ['/', '/about', '/offers', '/social', '/comingsoon', '/community', '/datenschutz', '/impressum', '/kontakt', '/tabs', '/old-index'];
const assets = new Set();
const previews = new Set();
const request = (path, options = {}) => fetch(new URL(path, base), { signal: AbortSignal.timeout(20000), ...options });
for (const route of routes) {
  const response = await request(route);
  assert.equal(response.status, 200, route);
  const html = await response.text();
  assert(html.includes('<main'), `Missing page shell: ${route}`);
  const preview = html.match(/<meta\s+property="og:image"\s+content="([^"]+)"/);
  assert(preview, `Missing social image: ${route}`);
  previews.add(new URL(preview[1]).pathname);
  for (const match of html.matchAll(/(?:src|href)="([^"<>]+)"/g)) {
    const url = new URL(match[1].replaceAll('&amp;', '&'), base);
    if (url.origin === base.origin && /\.(?:js|css|webp|png|jpg|svg)$/.test(url.pathname)) assets.add(url.pathname + url.search);
    if (url.pathname === '/_vercel/image') {
      // Vercel's image service is unavailable in the local Nitro server.
      assets.add(local ? url.searchParams.get('url') : url.pathname + url.search);
    }
  }
  if (route === '/kontakt') {
    for (const id of ['name', 'email', 'subject', 'message', 'privacy']) assert(html.includes(`id="${id}"`), id);
    assert.equal((html.match(/\brequired(?:[\s=>])/g) || []).length, 5);
  }
}
assert(assets.size > 10, 'Expected scripts, styles and images');
for (const path of [...assets, ...previews]) {
  const response = await request(path);
  assert.equal(response.status, 200, path);
  const bytes = new Uint8Array(await response.arrayBuffer());
  assert(bytes.length > 0, path);
  if (previews.has(path)) {
    assert.match(response.headers.get('content-type'), /image\/png/);
    assert.equal(Buffer.from(bytes.subarray(0, 8)).toString('hex'), '89504e470d0a1a0a');
  }
}
for (const route of ['/robots.txt', '/sitemap.xml']) assert.equal((await request(route)).status, 200, route);
assert.equal((await request('/security-smoke-missing')).status, 404);
// Invalid requests must fail before CAPTCHA verification or email delivery.
for (const body of [{}, { name: {}, email: 'test@example.com' }]) {
  assert.equal((await request('/api/contact', {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body),
  })).status, 400);
}
assert.equal((await request('/_og/d/security-smoke.png')).status, 404, 'Runtime image generation must be absent');
console.log(`PASS: ${routes.length} pages, ${assets.size} assets, ${previews.size} social image(s), sitemap, robots, 404 and invalid contact requests. No external form submission.`);
