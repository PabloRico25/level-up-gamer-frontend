
module.exports = function (config) {
  config.set({
    basePath: '',

    frameworks: ['jasmine'],

    files: [
      { pattern: 'tests/browser-setup.js', watched: false },
      { pattern: 'tests/build/ui.js', watched: false },
      { pattern: 'src/utils/tienda.js', watched: false, included: false, type: 'module' },
      { pattern: 'src/utils/regiones.js', watched: false, included: false, type: 'module' },
      { pattern: 'src/utils/validaciones.js', watched: false, included: false, type: 'module' },
      { pattern: 'src/services/authApi.js', watched: false, included: false, type: 'module' },
      { pattern: 'src/api/cliente.js', watched: false, included: false, type: 'module' },
      { pattern: 'src/api/productosApi.js', watched: false, included: false, type: 'module' },
      { pattern: 'src/api/categoriasApi.js', watched: false, included: false, type: 'module' },
      { pattern: 'tests/tienda.spec.js', watched: false, type: 'module' },
      { pattern: 'tests/integracion.spec.js', watched: false, type: 'module' },
      { pattern: 'tests/api.spec.js', watched: false, type: 'module' },
      { pattern: 'tests/componentes.spec.js', watched: false, type: 'module' },
      { pattern: 'tests/validaciones.spec.js', watched: false, type: 'module' }
    ],

    preprocessors: {
      'src/utils/tienda.js': ['coverage']
    },

    reporters: ['progress', 'coverage'],

    coverageReporter: {
      dir: 'coverage',
      reporters: [
        { type: 'html' },
        { type: 'json-summary', subdir: '.', file: 'resumen-cobertura.json' },
        { type: 'text-summary' }
      ]
    },

    browsers: ['ChromeHeadless'],

    singleRun: true,

    client: {
      clearContext: false
    }
  })
}
