import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';

const page = (file) => fileURLToPath(new URL(file, import.meta.url));

// Multi-page build: without this, Vite only builds index.html and the
// Privacy Policy and Terms links in the footer return 404 after deploy.
export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: page('./index.html'),
        privacy: page('./privacy.html'),
        terms: page('./terms.html'),
      },
    },
  },
});
