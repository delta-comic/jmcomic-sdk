import { defineConfig } from 'vite-plus'

export default defineConfig({
  pack: {
    loader: { '.wasm': 'dataurl' },
    plugins: [
      {
        name: 'inline-wasm',
        resolveId(source, importer) {
          if (source.endsWith('.wasm?inline')) return this.resolve(source.slice(0, -7), importer)
        },
      },
    ],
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
      'build': { command: 'vp pack', dependsOn: ['build:wasm'], cache: true },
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