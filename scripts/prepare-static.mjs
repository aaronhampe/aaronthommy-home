import { rm, readFile, readdir, stat } from 'node:fs/promises'
import { join } from 'node:path'
const root = '.output/public'
const remove = ['.htaccess', 'img/_social-icon-150x150.png.bak', 'img/aaronthommy-home-icon-600x600.png',
  'img/guitar-icon-200x300.png', 'img/video-thumbnail-500x300.jpg']
for (const path of remove) await rm(join(root, path), { force: true })
for (const file of await readdir(root, {recursive: true})) {
  if (/\.(map|bak)$/.test(file)) throw Error('Unexpected public file: '+file)
  if (!file.endsWith('.html')) continue
  const html = await readFile(join(root,file),'utf8')
  if (html.includes('/_vercel/image')) throw Error('Unresolved Vercel image on '+file)
}
for (const path of ['index.html','kontakt/index.html','tabs/index.html','robots.txt','sitemap.xml','img/record-512.webp']) {
  if (!(await stat(join(root,path))).size) throw Error('Empty file: '+path)
}
// The font files are only used by the build-time social card renderer.
await rm(join(root, '_og-static-fonts'), { recursive: true, force: true })
for (const name of ['/', '/about', '/offers', '/social', '/community', '/comingsoon', '/kontakt', '/tabs', '/impressum', '/datenschutz', '/old-index']) {
  const page = await readFile(join(root,name,'index.html'),'utf8')
  if (!page.includes('<main') || !page.includes('og:image')) throw Error('Incomplete page: '+name)
  for (const match of page.matchAll(/(?:src|href|content)="((?:https:\/\/www\.aaronthommy\.com)?\/[^"]+\.(?:png|webp|css|js|json|jpg|ico|svg))"/g)) {
    const path = new URL(match[1], 'https://www.aaronthommy.com').pathname
    if (!(await stat(join(root,path))).size) throw Error('Missing asset: '+path)
  }
}
