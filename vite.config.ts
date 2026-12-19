import { defineConfig } from 'vite'
import userscript from 'vite-userscript-plugin'
import pkg from './package.json' with { type: 'json' }

export default defineConfig((config) => {
  return {
    base: './',
    build: {
      minify: true,
      sourcemap: config.mode === 'development',
    },
    plugins: [
      userscript({
        entry: 'src/index.ts',
        autoMetaUrls: true,
        header: {
          name: pkg.name,
          version: pkg.version,
          description: pkg.description,
          homepage: 'https://github.com/greasify/fragment-userscript',
          icon: 'greasify.svg',
          match: ['https://fragment.com/*'],
        },
        server: {
          file: true,
        },
      }),
    ],
  }
})
