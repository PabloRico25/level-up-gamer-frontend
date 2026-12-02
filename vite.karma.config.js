import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import istanbul from 'istanbul-lib-instrument'

// Instrumenta los componentes de src/ antes de transformar el JSX,
// para que Karma (karma-coverage) informe la cobertura de cada archivo
// con las líneas del código original. utils/tienda.js se excluye porque
// Karma ya lo instrumenta por separado (preprocessors en karma.conf.cjs).
function coberturaComponentes() {
  const instrumentador = istanbul.createInstrumenter({
    esModules: true,
    compact: false,
    parserPlugins: ['jsx', 'objectRestSpread', 'optionalCatchBinding', 'dynamicImport', 'importMeta', 'topLevelAwait']
  })
  return {
    name: 'cobertura-componentes',
    enforce: 'pre',
    transform(codigo, id) {
      const ruta = id.replace(/\\/g, '/')
      if (!ruta.includes('/src/') || ruta.endsWith('/src/utils/tienda.js') || !/\.(jsx?|mjs)$/.test(ruta)) return null
      return { code: instrumentador.instrumentSync(codigo, id), map: null }
    }
  }
}

export default defineConfig({
  plugins: [coberturaComponentes(), react()],
  build: {
    emptyOutDir: true,
    outDir: 'tests/build',
    lib: {
      entry: 'tests/ui-entry.jsx',
      name: 'LevelUpTestBundle',
      formats: ['iife'],
      fileName: () => 'ui.js'
    }
  }
})
