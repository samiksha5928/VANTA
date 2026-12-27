import fs from 'node:fs'
import { items } from './src/catalog.js'
const read = (path) => fs.readFileSync('dist/' + path, 'utf8')
const embed = (file, mime) =>
  'data:' +
  mime +
  ';base64,' +
  fs.readFileSync('dist/' + file).toString('base64')
let html = read('index.html')
const js = read(html.match(/src="\.\/(.*?)"/)[1])
const css = read(html.match(/href="\.\/(.*?)"/)[1]).replace(
  /url\(["']?\.\/(.*?\.woff2)["']?\)/g,
  (_, f) => 'url(' + embed('assets/' + f, 'font/woff2') + ')',
)
const pics = items.map((_, i) => embed('shape' + i + '.webp', 'image/webp'))
html = html
  .replace(/<script .*?<\/script>/, '')
  .replace(/<link rel="stylesheet" .*?>/, () => '<style>' + css + '</style>')
  .replace(
    '</body>',
    () =>
      '<script type="module">window.__renders=' +
      JSON.stringify(pics) +
      ';' +
      js.replaceAll('</script>', '<\\/script>') +
      '</script></body>',
  )
fs.writeFileSync('Open-Vanta.html', html)
