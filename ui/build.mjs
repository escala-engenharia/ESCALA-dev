import { build } from 'vite'
import { mkdir, readFile, writeFile, readdir } from 'node:fs/promises'

const outDir = new URL('../assets/controles/', import.meta.url)
const bundle = await build({
  publicDir: false,
  define: { 'process.env.NODE_ENV': '"production"' },
  build: {
    write: false,
    minify: true,
    sourcemap: false,
    lib: { entry: 'controles.jsx', name: 'EscalaUI', formats: ['iife'], fileName: () => 'vitrea.js', cssFileName: 'vitrea' },
    rolldownOptions: {
      onwarn(warning, log) {
        if (warning.code !== 'MODULE_LEVEL_DIRECTIVE' || !warning.message.includes('use client')) log(warning)
      },
      output: { codeSplitting: false }
    }
  }
})
await mkdir(outDir, {recursive:true})
for (const file of [bundle].flat().flatMap(chunk => chunk.output)) {
  if (!['vitrea.js', 'vitrea.css'].includes(file.fileName)) throw Error(file.fileName)
  await writeFile(new URL(file.fileName, outDir), file.type === 'chunk' ? file.code : file.source)
}

const licenses = []
for (const dep of ['react', 'react-dom', 'scheduler', '@ui-sdk/core', '@ui-sdk/react', 'glisse']) {
  licenses.push(dep, await readFile('node_modules/' + dep + '/LICENSE', 'utf8'))
}
const dir = 'node_modules/vitrea-glass/licenses/'
for (const name of (await readdir(dir)).sort()) {
  licenses.push(name, await readFile(dir + name, 'utf8'))
}
await writeFile(new URL('licenses.txt', outDir), licenses.join('\n\n').replace(/\s+$/gm, '') + '\n')
