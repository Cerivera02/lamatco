import { defineConfig } from 'vite';

import react from '@vitejs/plugin-react';

import tailwindcss from '@tailwindcss/vite';

import { VitePWA } from 'vite-plugin-pwa';

import { fileURLToPath, URL } from 'node:url';



export default defineConfig({

  plugins: [

    react(),

    tailwindcss(),

    VitePWA({

      registerType: 'autoUpdate',

      includeAssets: ['favicon.svg', 'pwa-icon.svg', 'apple-touch-icon.png'],

      manifest: {

        name: 'Lamatco',

        short_name: 'Lamatco',

        description: 'Sistema de gestión Lamatco',

        theme_color: '#1d4ed8',

        background_color: '#f1f5f9',

        display: 'standalone',

        orientation: 'portrait',

        scope: '/',

        start_url: '/',

        lang: 'es',

        icons: [

          {

            src: 'pwa-192x192.png',

            sizes: '192x192',

            type: 'image/png',

          },

          {

            src: 'pwa-512x512.png',

            sizes: '512x512',

            type: 'image/png',

          },

          {

            src: 'pwa-512x512.png',

            sizes: '512x512',

            type: 'image/png',

            purpose: 'maskable',

          },

        ],

      },

      workbox: {

        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],

        navigateFallback: '/index.html',

        navigateFallbackDenylist: [/^\/api/],

        runtimeCaching: [

          {

            urlPattern: ({ url }) => url.pathname.startsWith('/api/'),

            handler: 'NetworkOnly',

          },

        ],

      },

      devOptions: {

        enabled: true,

      },

    }),

  ],

  resolve: {

    alias: {

      '@': fileURLToPath(new URL('./src', import.meta.url)),

    },

  },

  server: {

    port: 5173,

    proxy: {

      '/api': {

        target: 'http://localhost:3000',

        changeOrigin: true,

      },

    },

  },

});


