const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const BASE_PATH = '/calculadora-salarial';

const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
const appVersion = pkg.version || '1.5.1';

const indexPath = path.join(DIST, 'index.html');
if (!fs.existsSync(indexPath)) {
  throw new Error('No se encontró dist/index.html. Ejecuta primero "npx expo export -p web".');
}

// 1. Copiar ícono PWA y Apple Touch Icon
const iconSrc = path.join(ROOT, 'assets', 'icon.png');
if (fs.existsSync(iconSrc)) {
  fs.copyFileSync(iconSrc, path.join(DIST, 'apple-touch-icon.png'));
  fs.copyFileSync(iconSrc, path.join(DIST, 'icon-512.png'));
}

// 2. Generar manifest.json para instalación PWA en Safari iOS / Android Chrome
const manifest = {
  name: 'Calculadora Salarial',
  short_name: 'Salario',
  description: 'Calculadora salarial con guardias, horas extras y tasa BCV',
  start_url: `${BASE_PATH}/`,
  scope: `${BASE_PATH}/`,
  display: 'standalone',
  orientation: 'portrait',
  background_color: '#240B52',
  theme_color: '#240B52',
  lang: 'es',
  icons: [
    {
      src: `${BASE_PATH}/icon-512.png`,
      sizes: '512x512',
      type: 'image/png',
      purpose: 'any maskable',
    },
  ],
};
fs.writeFileSync(path.join(DIST, 'manifest.json'), JSON.stringify(manifest, null, 2), 'utf8');

// 3. Service Worker ligero (network-first para shell PWA; nunca cachea APIs externas)
const swContent = `const CACHE_NAME = 'calc-salarial-v${appVersion}';
const BASE_PATH = '${BASE_PATH}';

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin || !url.pathname.startsWith(BASE_PATH)) {
    return;
  }

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response && response.status === 200) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});
`;
fs.writeFileSync(path.join(DIST, 'sw.js'), swContent, 'utf8');

// 4. Inyectar metadatos PWA / iOS Safari y registro de SW en index.html
let html = fs.readFileSync(indexPath, 'utf8');

html = html.replace('<html lang="en">', '<html lang="es">');
html = html.replace(
  /<meta name="viewport"[^>]*>/i,
  '<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover" />'
);

const pwaHeadTags = `
    <meta name="apple-mobile-web-app-capable" content="yes" />
    <meta name="mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
    <meta name="apple-mobile-web-app-title" content="Salario" />
    <link rel="apple-touch-icon" href="${BASE_PATH}/apple-touch-icon.png" />
    <link rel="manifest" href="${BASE_PATH}/manifest.json" />
    <style id="pwa-polish">
      html, body {
        margin: 0;
        padding: 0;
        background-color: #240B52;
        overscroll-behavior-y: none;
        -webkit-tap-highlight-color: transparent;
      }
      input, textarea {
        font-size: 16px;
      }
    </style>
  </head>`;

if (!html.includes('apple-mobile-web-app-capable')) {
  html = html.replace('</head>', pwaHeadTags);
}

const swRegisterScript = `
    <script>
      if ('serviceWorker' in navigator) {
        window.addEventListener('load', function () {
          navigator.serviceWorker.register('${BASE_PATH}/sw.js').catch(function () {});
        });
      }
    </script>
  </body>`;

if (!html.includes('serviceWorker.register')) {
  html = html.replace('</body>', swRegisterScript);
}

fs.writeFileSync(indexPath, html, 'utf8');
fs.writeFileSync(path.join(DIST, '404.html'), html, 'utf8');
fs.writeFileSync(path.join(DIST, '.nojekyll'), '', 'utf8');

console.log(`PWA lista en dist/ para v${appVersion} (${BASE_PATH})`);
