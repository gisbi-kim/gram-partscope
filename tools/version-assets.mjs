// GitHub Pages can return yesterday's styles and modules to repeat visitors.
// Version local imports together in index.html without changing Node imports.
import { readFileSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'

const root = new URL('../', import.meta.url)
const index = new URL('index.html', root)
const before = readFileSync(index, 'utf8')
const version = (name) =>
  name +
  '?v=' +
  createHash('sha256')
    .update(readFileSync(new URL(name, root)))
    .digest('hex')
    .slice(0, 12)
const map = JSON.parse(before.match(/<script type="importmap">([\s\S]*?)<\/script>/)[1])
for (const name of ['audit26.js', 'comparison.js', 'model26.js', 'electronics.js', 'ink.js', 'smd.js']) {
  map.imports['./' + name] = version('./' + name)
}
const after = before
  .replace(/href="style\.css(?:\?v=\w+)?"/, 'href="' + version('style.css') + '"')
  .replace(/import\('\.\/app\.js(?:\?v=\w+)?'\)/, "import('" + version('./app.js') + "')")
  .replace(
    /<script type="importmap">[\s\S]*?<\/script>/,
    '<script type="importmap">\n      ' +
      JSON.stringify(map, null, 2).replaceAll('\n', '\n      ') +
      '\n    </script>',
  )
if (process.argv.includes('--check')) {
  if (before !== after) throw Error('Refresh asset versions with node tools/version-assets.mjs')
} else if (before !== after) {
  writeFileSync(index, after)
}
