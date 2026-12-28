import { appendFileSync, existsSync } from 'node:fs';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { resolve } from 'node:path';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { defineConfig } from 'vitest/config';

const reloadOpenPages = `
self.addEventListener('activate', function (event) {
  event.waitUntil((async function () {
    var cache = await caches.open('detteapp-reload');
    var mark = await cache.match('/__reload');
    var now = Date.now();
    if (mark && now - Number(await mark.text()) < 15000) return;
    await cache.put('/__reload', new Response(String(now)));
    var clients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    await Promise.all(clients.map(function (client) {
      if (!client.navigate) return undefined;
      return client.navigate(client.url).catch(function () { return undefined; });
    }));
  })());
});
`;

function reloadOpenPagesPlugin() {
  let outDir = 'dist';
  return {
    name: 'reload-open-pages',
    apply: 'build' as const,
    configResolved(config: { build: { outDir: string } }) {
      outDir = config.build.outDir;
    },
    closeBundle: {
      sequential: true,
      order: 'post' as const,
      handler() {
        const file = resolve(outDir, 'sw.js');
        if (!existsSync(file)) return;
        appendFileSync(file, reloadOpenPages);
      },
    },
  };
}

function apkDownloadHeaders(req: IncomingMessage, res: ServerResponse, next: () => void) {
  const path = req.url?.split('?')[0];
  if (path === '/detteapp.apk') {
    res.setHeader('Content-Type', 'application/vnd.android.package-archive');
    res.setHeader('Content-Disposition', 'attachment; filename="DetteApp.apk"');
  }
  next();
}

function viewerApi(load: (url: string) => Promise<Record<string, unknown>>) {
  return (req: IncomingMessage, res: ServerResponse, next: () => void) => {
    const path = req.url?.split('?')[0];
    if (path !== '/api/viewer') {
      next();
      return;
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.statusCode = 405;
      res.setHeader('cache-control', 'private, no-store');
      res.end();
      return;
    }
    void (async () => {
      let payload: { name: string | null } = { name: null };
      try {
        const loaded = await load('/server/viewer.ts');
        const viewerBody = loaded.viewerBody;
        if (typeof viewerBody === 'function') {
          payload = await (viewerBody as (request: IncomingMessage) => Promise<{ name: string | null }>)(req);
        }
      } catch (error) {
        const message = error instanceof Error ? error.message : 'viewer route failed';
        console.error(`viewer route: ${message}`);
      }
      const body = JSON.stringify(payload);
      res.statusCode = 200;
      res.setHeader('content-type', 'application/json; charset=utf-8');
      res.setHeader('cache-control', 'private, no-store');
      res.end(req.method === 'HEAD' ? undefined : body);
    })();
  };
}

export default defineConfig({
  plugins: [
    {
      name: 'apk-download',
      configureServer(server) {
        server.middlewares.use(viewerApi((url) => server.ssrLoadModule(url)));
        server.middlewares.use(apkDownloadHeaders);
      },
      configurePreviewServer(server) {
        server.middlewares.use(apkDownloadHeaders);
      },
    },
    react(),
    reloadOpenPagesPlugin(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: null,
      includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'DetteApp — Suivi des impayés',
        short_name: 'DetteApp',
        description: 'Suivez vos créances, vos paiements et vos relances. Les données restent sur l’appareil.',
        lang: 'fr',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#1565c0',
        theme_color: '#1565c0',
        icons: [
          { src: 'pwa-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2,webmanifest}'],
        navigateFallback: 'index.html',
        navigateFallbackDenylist: [/detteapp\.apk$/, /^\/api\//],
      },
    }),
  ],
  server: {
    host: '127.0.0.1',
    port: 4732,
    strictPort: true,
  },
  preview: {
    host: '127.0.0.1',
    port: 4732,
    strictPort: true,
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts', 'server/**/*.test.ts'],
  },
});
