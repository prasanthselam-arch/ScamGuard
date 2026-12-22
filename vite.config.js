import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const apiProxyConfig = {
  // Forward all /api requests from React to FastAPI (port 8000)
  '/api': {
    target: 'http://127.0.0.1:8000',
    changeOrigin: true,
    timeout: 25000,
    proxyTimeout: 25000,
  },
};

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: apiProxyConfig,
  },
  preview: {
    port: 4173,
    proxy: apiProxyConfig,
  },
});
