import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [
    react({
      babel: {
        plugins: ['babel-plugin-react-compiler'],
      },
    }),
  ],
  server: {
    // Forward API calls to the backend (docker compose), so the frontend and the
    // API share one origin: the session cookie just works and no CORS is needed.
    proxy: {
      '/api': {
        target: process.env.VITE_API_PROXY_TARGET ?? 'http://localhost:3000',
      },
    },
  },
  build: {
    outDir: 'build',
  },
});
