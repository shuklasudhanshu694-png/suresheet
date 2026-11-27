import { defineConfig, type UserConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import path from 'node:path';

const SRC = path.resolve(__dirname, 'src');

const config: UserConfig = {
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'auto',
      strategies: 'generateSW',
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico,webmanifest}'],
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [/^\/(privacy|security)\.html$/],
        cleanupOutdatedCaches: true,
        maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
        runtimeCaching: [
          {
            urlPattern: ({ url }) =>
              url.origin === self.location.origin && /\.(?:png|svg|ico|woff2?)$/.test(url.pathname),
            handler: 'CacheFirst',
            options: {
              cacheName: 'static-assets',
              expiration: { maxEntries: 100, maxAgeSeconds: 60 * 60 * 24 * 30 },
            },
          },
        ],
      },
      manifest: false,
      devOptions: { enabled: false },
    }),
  ],
  resolve: {
    alias: {
      '@': SRC,
      '@core': path.resolve(SRC, 'core'),
      '@ui': path.resolve(SRC, 'ui'),
      '@app': path.resolve(SRC, 'app'),
      '@lib': path.resolve(SRC, 'lib'),
      '@store': path.resolve(SRC, 'store'),
      '@workers': path.resolve(SRC, 'workers'),
      '@tests': path.resolve(SRC, 'tests'),
    },
  },
  worker: {
    format: 'es',
    plugins: () => [react()],
  },
  build: {
    target: 'es2022',
    sourcemap: true,
    cssCodeSplit: true,
    reportCompressedSize: true,
    chunkSizeWarningLimit: 900,
    assetsInlineLimit: 4096,
    rollupOptions: {
      output: {
        manualChunks(id: string) {
          if (!id.includes('node_modules')) return undefined;
          if (id.includes('exceljs')) return 'vendor-exceljs';
          if (id.includes('xlsx')) return 'vendor-xlsx';
          if (id.includes('echarts') || id.includes('zrender')) return 'vendor-echarts';
          if (id.includes('papaparse')) return 'vendor-papaparse';
          if (id.includes('dexie')) return 'vendor-dexie';
          if (id.includes('@radix-ui')) return 'vendor-radix';
          if (id.includes('lucide')) return 'vendor-icons';
          return 'vendor-shared';
        },
        assetFileNames: 'assets/[name]-[hash][extname]',
        chunkFileNames: 'assets/[name]-[hash].js',
        entryFileNames: 'assets/[name]-[hash].js',
      },
    },
  },
  server: {
    port: 5173,
    strictPort: true,
    host: true,
    headers: {
      'Cross-Origin-Opener-Policy': 'same-origin',
      'Cross-Origin-Embedder-Policy': 'require-corp',
    },
  },
  preview: {
    port: 4173,
    strictPort: true,
  },
  optimizeDeps: {
    exclude: ['xlsx', 'exceljs'],
  },
  define: {
    __APP_VERSION__: JSON.stringify(process.env.npm_package_version ?? '1.0.0'),
    __BUILD_TIME__: JSON.stringify(new Date().toISOString()),
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/tests/setup.ts'],
    css: false,
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'lcov'],
      exclude: ['**/*.d.ts', '**/types/**', 'src/main.tsx', 'src/tests/**'],
    },
  },
} as UserConfig & { test: unknown };

export default defineConfig(config);
