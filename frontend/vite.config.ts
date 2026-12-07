import path from 'node:path';
import type { IncomingMessage } from 'node:http';
import { defineConfig, type ProxyOptions } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const bypassHtmlRequests = (req: IncomingMessage) => {
  if (req.headers.accept?.includes('text/html')) {
    return '/index.html';
  }
  return undefined;
};

const apiProxyConfig: ProxyOptions = {
  target: 'http://localhost:3000',
  changeOrigin: true,
  bypass: bypassHtmlRequests,
};

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
  build: {
    rolldownOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/recharts') || id.includes('node_modules/d3-')) {
            return 'charts';
          }
          if (id.includes('node_modules/@radix-ui')) {
            return 'radix';
          }
          if (
            id.includes('node_modules/react/') ||
            id.includes('node_modules/react-dom/') ||
            id.includes('node_modules/react-router')
          ) {
            return 'react-vendor';
          }
          return undefined;
        },
      },
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/jogadores': apiProxyConfig,
      '/treinos': apiProxyConfig,
      '/configuracao': apiProxyConfig,
      '/relatorios': apiProxyConfig,
    },
  },
});
