import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from '@vizejs/vite-plugin/vite-plus'
import browserslist from 'browserslist'
import { browserslistToTargets } from 'lightningcss'
import { lazyPlugins, type Plugin } from 'vite-plus'

import { pluginName } from './src/constants.ts'

export default defineConfig({
  base: './',
  css: {
    lightningcss: { targets: browserslistToTargets(browserslist('> 1%, last 2 versions')) },
    transformer: 'lightningcss',
  },
  plugins: lazyPlugins(async () => {
    const [{ deltaComic }, { default: tailwindcss }] = await Promise.all([
      import('@delta-comic/client/vite'),
      import('@tailwindcss/vite'),
    ])
    return [
      {
        name: 'jmcomic-inline-decoder',
        generateBundle(_, bundle) {
          // Rolldown lists the inlined decoder as a dynamic import of its own entry.
          for (const chunk of Object.values(bundle))
            if (chunk.type === 'chunk')
              chunk.dynamicImports = chunk.dynamicImports.filter(id => id !== chunk.fileName)
        },
      } satisfies Plugin,
      tailwindcss(),
      deltaComic({
        id: pluginName,
        name: '禁漫天堂',
        entry: './src/main.ts',
        supportCoreVersion: '3.0.0-next.34',
        exports: { './platform': './src/platform.ts' },
      }),
    ]
  }),
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  run: {
    tasks: {
      build: {
        command: 'vp build',
        dependsOn: [{ task: 'build', from: 'dependencies' }],
        cache: true,
      },
      dev: {
        command: 'vp dev',
        dependsOn: [{ task: 'build', from: 'dependencies' }],
        cache: false,
      },
      typecheck: {
        command: [
          'tsrs --fast --runExternalCode -p tsconfig.app.json --noEmit',
          'tsrs --fast --runExternalCode -p tsconfig.node.json --noEmit',
        ],
        dependsOn: [{ task: 'build', from: 'dependencies' }],
        cache: true,
      },
    },
  },
  server: { host: true, port: 6173, strictPort: true },
}).withVue({})