import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export function buildStaticSite({
  rootDir = __dirname,
  outDir = path.join(__dirname, 'dist'),
} = {}) {
  const sourceFile = path.join(rootDir, 'portfolio.html');
  if (!fs.existsSync(sourceFile)) {
    throw new Error(`Missing source file: ${sourceFile}`);
  }

  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(outDir, { recursive: true });

  const indexDest = path.join(outDir, 'index.html');
  const portfolioDest = path.join(outDir, 'portfolio.html');

  fs.copyFileSync(sourceFile, indexDest);
  fs.copyFileSync(sourceFile, portfolioDest);

  return { outDir, files: [indexDest, portfolioDest] };
}

const isMain =
  process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url;

if (isMain) {
  const result = buildStaticSite();
  console.log(`Built static portfolio into ${path.relative(process.cwd(), result.outDir)}/`);
}
