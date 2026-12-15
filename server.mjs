import fs from 'node:fs';
import http from 'node:http';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const require = createRequire(import.meta.url);

// Lightweight .env loader (does not overwrite host-injected env vars like Hostinger PORT)
function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  const content = fs.readFileSync(filePath, 'utf8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIdx = line.indexOf('=');
    if (eqIdx === -1) continue;
    const key = line.slice(0, eqIdx).trim();
    let val = line.slice(eqIdx + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!(key in process.env)) {
      process.env[key] = val;
    }
  }
}

loadEnvFile(path.join(__dirname, '.env'));
loadEnvFile(path.join(__dirname, 'backend', '.env'));

const port = Number(process.env.PORT) || 3000;
const hostname = process.env.HOST || '0.0.0.0';
const dev = process.argv.includes('--dev');

async function startUnifiedServer() {
  // 1. Boot NestJS Backend (in-memory Express adapter, no separate port)
  const { createUnifiedBackend } = await import('./backend/dist/unified.js');
  const { app: nestApp, expressApp, apiPrefix } = await createUnifiedBackend();

  const { ProductsService } = await import(
    './backend/dist/modules/products/products.service.js'
  );
  const { CategoriesService } = await import(
    './backend/dist/modules/categories/categories.service.js'
  );
  const productsService = nestApp.get(ProductsService);
  const categoriesService = nestApp.get(CategoriesService);

  globalThis.__yssApi = {
    getProducts: (query = { limit: 100 }) => productsService.findAll(query),
    getProductBySlug: (slug) => productsService.findBySlug(slug),
    getCategories: () => categoriesService.findAll(false),
  };

  // 2. Boot Next.js Frontend
  const next = require(path.join(__dirname, 'frontend', 'node_modules', 'next'));
  const nextApp = next({
    dev,
    dir: path.join(__dirname, 'frontend'),
  });
  const nextHandler = nextApp.getRequestHandler();
  await nextApp.prepare();

  const apiBasePath = `/${apiPrefix.replace(/^\/+|\/+$/g, '')}`;
  const uploadsRoot = path.join(__dirname, 'frontend', 'public', 'uploads');

  const mimeMap = {
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.webp': 'image/webp',
    '.avif': 'image/avif',
  };

  // 3. Unified HTTP dispatcher on ONE port
  const server = http.createServer((req, res) => {
    const url = req.url || '/';
    const cleanPath = url.split('?')[0];

    if (cleanPath.startsWith('/uploads/')) {
      const rel = cleanPath.slice('/uploads/'.length);
      const resolved = path.resolve(uploadsRoot, rel);
      if (resolved.startsWith(uploadsRoot) && fs.existsSync(resolved)) {
        const ext = path.extname(resolved).toLowerCase();
        res.writeHead(200, {
          'Content-Type': mimeMap[ext] || 'application/octet-stream',
          'Cache-Control': 'public, max-age=31536000, immutable',
        });
        fs.createReadStream(resolved).pipe(res);
        return;
      }
      res.writeHead(404);
      res.end('Not found');
      return;
    }

    if (
      url === apiBasePath ||
      url.startsWith(`${apiBasePath}/`) ||
      url.startsWith(`${apiBasePath}?`) ||
      url === '/api/docs' ||
      url.startsWith('/api/docs/') ||
      url.startsWith('/api/docs-json')
    ) {
      return expressApp(req, res);
    }
    return nextHandler(req, res);
  });

  server.listen(port, hostname, () => {
    console.log(
      `[YourSecretSanta Unified] Running on http://${hostname}:${port}`,
    );
    console.log(
      `[YourSecretSanta Unified] Storefront & Dashboards: / | API: ${apiBasePath} | Swagger: /api/docs`,
    );
  });

  const shutdown = async (signal) => {
    console.log(`\nReceived ${signal}, shutting down gracefully...`);
    server.close(async () => {
      await nestApp.close();
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10000).unref();
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

startUnifiedServer().catch((err) => {
  console.error('Failed to start unified server:', err);
  process.exit(1);
});
