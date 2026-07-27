import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { POST as generateHandler } from './api/generate.js';

/**
 * Vite plugin that serves POST /api/generate via the handler in api/generate.js.
 * The API key lives in process.env — never reaches the browser bundle.
 */
function apiPlugin() {
  return {
    name: 'vite-api-plugin',
    configureServer(server) {
      server.middlewares.use('/api/generate', (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ message: 'Method not allowed' }));
          return;
        }

        let bodyRaw = '';
        req.on('data', (chunk) => (bodyRaw += chunk.toString()));
        req.on('end', async () => {
          // Minimal Request-compatible shim
          const mockRequest = {
            method: req.method,
            json: async () => {
              try {
                return JSON.parse(bodyRaw);
              } catch {
                throw new Error('Invalid JSON body');
              }
            },
            text: async () => bodyRaw,
          };

          try {
            const response = await generateHandler(mockRequest);
            const responseText = await response.text();
            res.statusCode = response.status ?? 200;
            res.setHeader('Content-Type', 'application/json');
            res.end(responseText);
          } catch (err) {
            console.error('[API Plugin Error]', err);
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ message: err.message ?? 'Internal server error' }));
          }
        });
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  // Expose env vars to the Node.js process (not to the browser)
  process.env.GEMINI_API_KEY = env.GEMINI_API_KEY;

  return {
    plugins: [react(), apiPlugin()],
    server: {
      port: 5173,
    },
  };
});
