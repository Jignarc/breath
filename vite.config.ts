/**
 * vite.config.ts — Vite build configuration for the Breath SPA.
 * Adds a tiny dev-only middleware that mounts api/aqi.ts at /api/aqi so
 * the Vercel-shaped handler can be exercised without `vercel dev`.
 */
import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import type { VercelRequest, VercelResponse } from '@vercel/node';

/**
 * Vite plugin that compiles api/aqi.ts on the fly and serves it at /api/aqi
 * on the Vite dev server. Adapts Node's req/res into the minimal subset of
 * VercelRequest/VercelResponse the handler relies on (query, status, json).
 *
 * @returns A Vite Plugin to register in the `plugins` array
 * @example
 *   plugins: [react(), apiMiddleware()]
 */
function apiMiddleware(): Plugin {
  return {
    name: 'breath-api',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url || !req.url.startsWith('/api/aqi')) return next();
        try {
          const url = new URL(req.url, 'http://localhost');
          const query: Record<string, string> = {};
          url.searchParams.forEach((v, k) => {
            query[k] = v;
          });

          const vRes = res as unknown as VercelResponse;
          vRes.status = (code: number): VercelResponse => {
            res.statusCode = code;
            return vRes;
          };
          vRes.json = (body: unknown): VercelResponse => {
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify(body));
            return vRes;
          };

          const vReq = Object.assign(req, { query }) as unknown as VercelRequest;
          const mod = await server.ssrLoadModule('/api/aqi.ts');
          const handler = mod.default as (
            req: VercelRequest,
            res: VercelResponse,
          ) => Promise<void>;
          await handler(vReq, vRes);
        } catch (err) {
          next(err);
        }
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  // Surface .env / .env.local vars (incl. WAQI_TOKEN) to the Node dev server.
  const env = loadEnv(mode, process.cwd(), '');
  process.env = { ...process.env, ...env };
  return {
    plugins: [react(), apiMiddleware()],
  };
});
