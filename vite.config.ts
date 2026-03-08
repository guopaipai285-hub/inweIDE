import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

function bingImageApiPlugin() {
    return {
      name: 'bing-image-api',
      configureServer(server: any) {
        server.middlewares.use(async (req: any, res: any, next: any) => {
          try {
            if (!req?.url?.startsWith('/api/bing-images')) return next();
            const u = new URL(req.url, 'http://localhost');
            const q = (u.searchParams.get('q') ?? '').trim();
            const count = Math.max(1, Math.min(24, Number(u.searchParams.get('count') ?? '8') || 8));
            const offset = Math.max(0, Number(u.searchParams.get('offset') ?? '0') || 0);
            if (!q) {
              res.statusCode = 400;
              res.setHeader('Content-Type', 'application/json; charset=utf-8');
              res.end(JSON.stringify({ images: [], error: 'missing q' }));
              return;
            }

            const target = `https://www.bing.com/images/search?q=${encodeURIComponent(q)}&first=${offset + 1}&count=${count}&FORM=HDRSC2`;
            const r = await fetch(target, {
              headers: {
                'User-Agent':
                  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36',
                'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.6',
              },
            });
            const html = await r.text();

            const urls: string[] = [];
            const seen = new Set<string>();
            const re = /"murl":"(https?:\\\\\/\\\\\/[^"]+)"/g;
            let m: RegExpExecArray | null;
            while ((m = re.exec(html)) && urls.length < count) {
              const raw = m[1].replace(/\\\\\//g, '/');
              if (!seen.has(raw)) {
                seen.add(raw);
                urls.push(raw);
              }
            }

            res.statusCode = 200;
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            res.end(JSON.stringify({ images: urls, source: 'bing', q, count, offset }));
          } catch {
            res.statusCode = 200;
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            res.end(JSON.stringify({ images: [], error: 'failed' }));
          }
        });
      },
    };
}

export default defineConfig(({ command, mode }) => {
    const env = loadEnv(mode, '.', '');
    return {
      // Use relative asset paths for `vite build` so `dist/index.html` can be opened directly.
      // Keep default base during dev for correct HMR and routing behavior.
      base: command === 'build' ? './' : '/',
      server: {
        port: 3000,
        host: '0.0.0.0',
      },
      plugins: [react(), bingImageApiPlugin()],
      define: {
        'process.env.API_KEY': JSON.stringify(env.GEMINI_API_KEY),
        'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY)
      },
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      }
    };
});
