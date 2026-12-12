import {defineConfig, loadEnv} from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({mode}) => {
  // The same BACKEND_PORT as docker-compose.yml, from the shell or from `.env`.
  const env = loadEnv(mode, process.cwd(), ['BACKEND_PORT', 'VITE_API_PROXY_TARGET']);
  const apiTarget = env.VITE_API_PROXY_TARGET || `http://localhost:${env.BACKEND_PORT || 3000}`;

  return {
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
          target: apiTarget,
        },
      },
    },
    build: {
      outDir: 'build',
    },
  };
});
