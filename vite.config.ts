import path from 'path';
import fs from 'fs';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

/** Bing 图片搜索代理（直接抓取 Bing，不走后端） */
function bingImageProxyPlugin() {
  return {
    name: 'bing-image-proxy',
    configureServer(server: any) {
      server.middlewares.use(async (req: any, res: any, next: any) => {
        if (!req?.url?.startsWith('/api/bing-images')) return next();
        try {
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
        } catch (error) {
          console.error('Bing Image Proxy Error:', error);
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(JSON.stringify({ error: 'Internal server error' }));
        }
      });
    },
  };
}

export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, '.', '');
  return {
    base: command === 'build' ? './' : '/',
    server: {
      port: 3000,
      host: '0.0.0.0',
      proxy: {
        // 后端 API 端点转发（排除前端源码 api/*.ts 和 bing-images）
        '/api/ai-chat': { target: 'http://localhost:8000', changeOrigin: true },
        '/api/qwen-chat': { target: 'http://localhost:8000', changeOrigin: true },
        '/api/ai-assistant': { target: 'http://localhost:8000', changeOrigin: true },
        '/api/auth': { target: 'http://localhost:8000', changeOrigin: true },
        '/api/users': { target: 'http://localhost:8000', changeOrigin: true },
        '/api/progress': { target: 'http://localhost:8000', changeOrigin: true },
        '/api/submissions': { target: 'http://localhost:8000', changeOrigin: true },
        '/api/ide-progress': { target: 'http://localhost:8000', changeOrigin: true },
        '/api/system-config': { target: 'http://localhost:8000', changeOrigin: true },
        '/api/enrollments': { target: 'http://localhost:8000', changeOrigin: true },
        '/api/ability-scores': { target: 'http://localhost:8000', changeOrigin: true },
        '/api/ai-conversations': { target: 'http://localhost:8000', changeOrigin: true },
        '/api/learning-events': { target: 'http://localhost:8000', changeOrigin: true },
        '/api/user-memory': { target: 'http://localhost:8000', changeOrigin: true },
        '/health': { target: 'http://localhost:8000', changeOrigin: true },
      },
    },
    plugins: [
      react(),
      bingImageProxyPlugin(),
      {
        name: 'image-resize-compress',
        apply: 'build',
        enforce: 'post',
        async closeBundle() {
          const sharp = (await import('sharp')).default;
          const distDir = path.resolve(__dirname, 'dist');
          const maxWidth = 1920;
          const jpegQuality = 80;
          const pngQuality = 80;
          const webpQuality = 80;
          const imageExts = ['.png', '.jpg', '.jpeg', '.webp'];

          // 递归查找所有图片
          function findImages(dir: string): string[] {
            const files: string[] = [];
            for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
              const fullPath = path.join(dir, entry.name);
              if (entry.isDirectory()) {
                files.push(...findImages(fullPath));
              } else if (imageExts.includes(path.extname(entry.name).toLowerCase())) {
                files.push(fullPath);
              }
            }
            return files;
          }

          const images = findImages(distDir);
          let totalSaved = 0;

          for (const file of images) {
            const originalSize = fs.statSync(file).size;
            const ext = path.extname(file).toLowerCase();
            try {
              let pipeline = sharp(file).resize({
                width: maxWidth,
                withoutEnlargement: true,  // 小图不放大
              });
              if (ext === '.png') {
                pipeline = pipeline.png({ quality: pngQuality });
              } else if (ext === '.jpg' || ext === '.jpeg') {
                pipeline = pipeline.jpeg({ quality: jpegQuality });
              } else if (ext === '.webp') {
                pipeline = pipeline.webp({ quality: webpQuality });
              }
              const buffer = await pipeline.toBuffer();
              if (buffer.length < originalSize) {
                fs.writeFileSync(file, buffer);
                const saved = originalSize - buffer.length;
                totalSaved += saved;
                const pct = Math.round((saved / originalSize) * 100);
                console.log(`  ✅ ${path.relative(distDir, file)} ${(originalSize/1024).toFixed(0)}KB → ${(buffer.length/1024).toFixed(0)}KB (-${pct}%)`);
              }
            } catch (e) {
              // 跳过处理失败的图片
            }
          }
          console.log(`\n📦 图片优化完成，总共节省 ${(totalSaved/1024/1024).toFixed(1)} MB`);
        }
      },
    ],
    preview: {
      host: '0.0.0.0',
      port: 4173,
      strictPort: true,
      allowedHosts: ['inwe-future.cn', 'www.inwe-future.cn', '124.223.41.158']
    },
    define: {
      // API 密钥不再暴露到客户端
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      }
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks: {
            // React 核心库
            'react-vendor': ['react', 'react-dom'],

            // 动画库
            'framer-motion': ['framer-motion'],

            // 图片压缩
            'image-compression': ['browser-image-compression'],

            // Three.js (已自动分离)
            'three': ['three'],
          },
        },
      },
      chunkSizeWarningLimit: 600,
      sourcemap: false,
      minify: 'esbuild',
    },
    optimizeDeps: {
      include: [
        'react',
        'react-dom',
        'framer-motion',
      ],
      exclude: [
        'three',
      ],
    },
  };
});
