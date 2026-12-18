import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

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

async function startBackendServer() {
  const { createUnifiedBackend } = await import('./backend/dist/unified.js');
  const { app: nestApp, expressApp, apiPrefix } = await createUnifiedBackend();
  const apiBasePath = `/${apiPrefix.replace(/^\/+|\/+$/g, '')}`;

  const server = http.createServer((req, res) => {
    const url = req.url || '/';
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

    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(
      JSON.stringify({
        status: 'ok',
        service: 'YourSecretSanta API',
        api: apiBasePath,
        docs: '/api/docs',
        storefront: 'https://yoursecretsanta1.vercel.app',
      }),
    );
  });

  server.listen(port, hostname, () => {
    console.log(
      `[YourSecretSanta API] Running on http://${hostname}:${port}${apiBasePath}`,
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

startBackendServer().catch((err) => {
  console.error('Failed to start backend server:', err);
  process.exit(1);
});
