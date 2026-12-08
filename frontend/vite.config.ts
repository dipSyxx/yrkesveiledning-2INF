import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'welcome-page',
      configureServer(server) {
        server.middlewares.use((req, _res, next) => {
          const [path] = req.url?.split('?') ?? [];
          if (path === '/velkommen' || path === '/velkommen/') req.url = '/velkommen/index.html';
          next();
        });
      },
    },
  ],
  server: {
    proxy: { '/api': 'http://127.0.0.1:3001' },
  },
});
