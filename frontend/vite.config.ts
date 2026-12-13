import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'preload-page-fonts',
      apply: 'build',
      transformIndexHtml(_html, { bundle }) {
        return Object.keys(bundle ?? {})
          .filter((file) => file.endsWith('.woff2'))
          .map((file) => ({
            tag: 'link',
            attrs: {
              rel: 'preload',
              href: `/${file}`,
              as: 'font',
              type: 'font/woff2',
              crossorigin: true,
            },
            injectTo: 'head-prepend' as const,
          }));
      },
    },
    {
      // Apache's CSP requires an external stylesheet instead of Sonner's inline style tag.
      name: 'sonner-external-styles',
      apply: 'build',
      transform(code, id) {
        if (!id.endsWith('/sonner/dist/index.mjs')) return;
        const css = /^__insertCSS\(.*\);?$/m;
        if (!css.test(code))
          this.error('Check Sonner CSS injection before updating the production build.');
        return code.replace(css, "import 'sonner/dist/styles.css';");
      },
    },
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
