import { readFile } from 'node:fs/promises'

import { defineConfig } from 'vite-plus'

export default defineConfig({
  pack: {
    loader: { '.wasm': 'dataurl' },
    plugins: [
      {
        name: 'inline-decoder-assets',
        async load(id) {
          if (id.endsWith('decode-worker.js?inline')) {
            const code = await readFile(id.slice(0, -7), 'base64')
            return `export default "data:text/javascript;base64,${code}"`
          }
        },
        resolveId(source, importer) {
          if (source.endsWith('.wasm?inline')) return this.resolve(source.slice(0, -7), importer)
        },
      },
    ],
    deps: { alwaysBundle: ['p-map'] },
    platform: 'neutral',
    entry: ['./src/index.ts', './src/browser.ts', './src/node.ts'],
    dts: { tsconfig: './tsconfig.app.json' },
    sourcemap: true,
  },
  run: {
    tasks: {
      'build:wasm': {
        command:
          'wasm-pack build ../image-decoder --target web --out-dir dist --out-name decoder --no-pack --no-opt --locked',
        cache: false,
      },
      'build:worker': {
        command:
          'vp pack --no-config src/decode-worker.ts --platform neutral --no-dts --out-dir ../image-decoder/dist/worker',
        dependsOn: ['build:wasm'],
        cache: true,
      },
      'build': { command: 'vp pack', dependsOn: ['build:worker'], cache: true },
      'typecheck': {
        dependsOn: ['build:wasm'],
        command: [
          'tsrs --fast --runExternalCode -p tsconfig.app.json --noEmit',
          'tsrs --fast --runExternalCode -p tsconfig.node.json --noEmit',
        ],
        cache: true,
      },
    },
  },
})