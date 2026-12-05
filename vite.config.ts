import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { resolve } from 'node:path';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';

function localCmsPlugin(): Plugin {
  return {
    name: 'local-cms-dev',
    configureServer(server) {
      server.middlewares.use('/api/local-cms/health', (_req, res) => {
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ ok: true, mode: 'local-dev' }));
      });

      server.middlewares.use('/api/local-cms/publish', (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.end(JSON.stringify({ error: 'Method not allowed' }));
          return;
        }
        const chunks: Buffer[] = [];
        req.on('data', (c) => chunks.push(c));
        req.on('end', () => {
          try {
            const body = JSON.parse(Buffer.concat(chunks).toString('utf8')) as {
              portfolio: unknown;
              files?: { path: string; base64?: string; delete?: boolean }[];
            };
            const root = process.cwd();

            if (body.files) {
              for (const f of body.files) {
                const cleanRel = f.path.replace(/^\/+/, '');
                if (!cleanRel.startsWith('public/')) {
                  throw new Error(`Invalid file path: ${f.path}`);
                }
                const abs = resolve(root, cleanRel);
                if (!abs.startsWith(resolve(root, 'public'))) {
                  throw new Error(`Path traversal blocked: ${f.path}`);
                }
                if (f.delete) {
                  if (existsSync(abs)) rmSync(abs, { force: true });
                } else if (f.base64) {
                  mkdirSync(resolve(abs, '..'), { recursive: true });
                  writeFileSync(abs, Buffer.from(f.base64, 'base64'));
                }
              }
            }

            if (body.portfolio) {
              writeFileSync(
                resolve(root, 'src/data/portfolio.json'),
                JSON.stringify(body.portfolio, null, 2) + '\n',
                'utf8',
              );
            }

            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ ok: true, savedAt: new Date().toISOString() }));
          } catch (err) {
            res.statusCode = 400;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: err instanceof Error ? err.message : 'Save failed' }));
          }
        });
      });

      server.middlewares.use('/api/local-cms/current', (_req, res) => {
        const data = readFileSync(resolve(process.cwd(), 'src/data/portfolio.json'), 'utf8');
        res.setHeader('Content-Type', 'application/json');
        res.end(data);
      });
    },
  };
}

// base './' lets the built site work from any path (GitHub Pages project sites, Netlify, Vercel).
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), localCmsPlugin()],
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        admin: resolve(__dirname, 'admin/index.html'),
      },
    },
  },
});
