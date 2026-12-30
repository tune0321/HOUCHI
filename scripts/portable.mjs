// Package the production bundle for local play without a static web server.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
const read = (path) => readFileSync('dist/' + path, 'utf8')
const data = (path, mime) =>
  'data:' + mime + ';base64,' + readFileSync('dist/' + path).toString('base64')
const lookup = Object.fromEntries(
  readdirSync('dist/art').map((name) => [name, data('art/' + name, 'image/webp')]),
)
const html = read('index.html')
  .replace(/<link rel="stylesheet"[^>]+href="\/([^"]+)">/, (_, href) => {
    const css = read(href)
      .replaceAll('/art/world.webp', lookup['world.webp'])
      .replace(/\/assets\/([\w.-]+\.woff2?)/g, (_, font) =>
        data('assets/' + font, 'font/' + font.split('.').at(-1)),
      )
    return '<style>' + css + '</style>'
  })
  .replace(/<script type="module"[^>]+src="\/([^"]+)"><\/script>/, (_, src) => {
    const js = read(src).replaceAll('</script', '<\\/script')
    return (
      '<script>window.eternalAssets=' +
      JSON.stringify(lookup) +
      '</script><script type="module">' +
      js +
      '</script>'
    )
  })
const notices = read('THIRD_PARTY_NOTICES.txt').replaceAll('&', '&amp;').replaceAll('<', '&lt;')
writeFileSync(
  'Eternal-Tamer.html',
  html.replace('</body>', () => '<pre hidden>' + notices + '</pre></body>'),
)
