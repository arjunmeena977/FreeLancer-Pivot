const scanner = require('i18next-scanner');
const vfs = require('vinyl-fs');
const fs = require('fs');
const path = require('path');

const scannerConfig = {
  input: [
    'src/**/*.{js,jsx}',
    '!src/**/*.test.{js,jsx}',
    '!src/i18n/**',
    '!**/node_modules/**',
  ],
  output: './',
  options: {
    debug: false,
    removeUnusedKeys: false,
    func: {
      list: ['t', 'i18next.t', 'i18n.t'],
      extensions: ['.js', '.jsx']
    },
    trans: {
      component: 'Trans',
      i18nKey: 'i18nKey',
      defaultsKey: 'defaults',
      extensions: ['.js', '.jsx'],
      fallbackKey: false
    },
    lngs: ['en', 'es', 'fr', 'de', 'it', 'pt', 'ru', 'pl', 'tr', 'ar', 'zh', 'ja', 'ko', 'th', 'vi', 'id', 'ms'],
    defaultLng: 'en',
    defaultValue: (lng, ns, key) => key,
    resource: {
      loadPath: 'src/i18n/locales/{{lng}}.json',
      savePath: 'src/i18n/locales/{{lng}}.json',
      jsonIndent: 2,
      lineEnding: '\n'
    },
    nsSeparator: false,
    keySeparator: '.',
  }
};

// Extract all text from JSX
function extractAllText() {
  console.log('🔍 Scanning all files for text to translate...');
  
  vfs.src(scannerConfig.input)
    .pipe(scanner(scannerConfig.options))
    .pipe(vfs.dest('./'));
}

extractAllText();

console.log('✅ Text extraction complete!');
