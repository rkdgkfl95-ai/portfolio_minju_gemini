import express from 'express';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const portfolioPath = path.join(__dirname, 'portfolio.html');

export function createApp() {
  const app = express();
  app.disable('x-powered-by');

  const servePortfolio = (_req, res) => {
    res.setHeader('Cache-Control', 'no-cache');
    res.sendFile(portfolioPath);
  };

  app.get('/', servePortfolio);
  app.get('/index.html', servePortfolio);
  app.get('/portfolio.html', servePortfolio);

  app.get('/health', (_req, res) => {
    res.status(200).json({ ok: true });
  });

  app.use((_req, res) => {
    res.status(404).type('text/plain').send('Not Found');
  });

  return app;
}

const isMain =
  process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url;

if (isMain) {
  const port = Number(process.env.PORT) || 3000;
  const host = '0.0.0.0';
  const app = createApp();
  app.listen(port, host, () => {
    console.log(`Portfolio server listening on http://${host}:${port}`);
  });
}
