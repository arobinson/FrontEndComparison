// Builds the nine apps as embeddable blog demos under demo-dist/demos/2026-11/<framework>/,
// each with its base path baked in and its API base pointing at /demos/2026-11/api
// (same-origin; served by the blog's Cloudflare Worker — see API-CONTRACT.md, emitted here).
//
// The perf builds are untouched: demo base/outDir are passed as CLI overrides on the same
// configs (SvelteKit takes SVELTE_BASE, which build:perf never sets), and the API base is
// rewritten in the EMITTED bundles, not in source, so benchmark code and bundle bytes are
// byte-identical with this script in the tree.
//
// Usage: node scripts/build-demos.mjs        (needs pnpm install done; uses Backend's sharp)

import { execSync } from 'child_process';
import { createRequire } from 'module';
import { cpSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const repo = dirname(fileURLToPath(import.meta.url)) + '/..';
const DEMO_ROUTE = '/demos/2026-11';
const outRoot = join(repo, 'demo-dist');
const treeRoot = join(outRoot, 'demos', '2026-11');
const API_SOURCE = 'http://localhost:3001/api';
const API_DEMO = `${DEMO_ROUTE}/api`;

const run = (cmd, cwd, env = {}) =>
  execSync(cmd, { cwd, stdio: 'inherit', env: { ...process.env, ...env } });

rmSync(outRoot, { recursive: true, force: true });
mkdirSync(treeRoot, { recursive: true });

// ---- 1. nine app builds, each at its demo base path -------------------------------------
const viteApps = [
  ['react', 'ReactFoodFacts'],
  ['solid', 'SolidFoodFacts'],
  ['solid-2', 'Solid2FoodFacts'],
  ['lit', 'LitFoodFacts'],
  ['vue', 'VueFoodFacts'],
  ['vue-vapor', 'VueVaporFoodFacts'],
  ['preact', 'PreactFoodFacts'],
];
for (const [slug, dir] of viteApps) {
  console.log(`\n=== ${slug} ===`);
  run(
    `pnpm exec vite build --config vite.config.perf.ts --base=${DEMO_ROUTE}/${slug}/ ` +
    `--outDir=${join(treeRoot, slug)} --emptyOutDir`,
    join(repo, dir)
  );
}

console.log('\n=== svelte ===');
run('pnpm exec vite build', join(repo, 'SvelteFoodFacts'), {
  NODE_ENV: 'production',
  SVELTE_BASE: `${DEMO_ROUTE}/svelte`,
});
cpSync(join(repo, 'SvelteFoodFacts', 'build'), join(treeRoot, 'svelte'), { recursive: true });

console.log('\n=== angular ===');
const ngTemp = join(treeRoot, 'angular-temp');
run(
  `pnpm exec ng build --configuration production --base-href ${DEMO_ROUTE}/angular/ ` +
  `--output-path ${ngTemp}`,
  join(repo, 'AngularFoodFacts')
);
renameSync(join(ngTemp, 'browser'), join(treeRoot, 'angular'));
rmSync(ngTemp, { recursive: true, force: true });

// ---- 2. point the emitted bundles at the demo API --------------------------------------
const textFiles = [];
(function walk(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (/\.(js|mjs|css|html)$/.test(e.name)) textFiles.push(p);
  }
})(treeRoot);

let rewritten = 0;
for (const file of textFiles) {
  const src = readFileSync(file, 'utf8');
  if (!src.includes(API_SOURCE)) continue;
  writeFileSync(file, src.replaceAll(API_SOURCE, API_DEMO));
  rewritten++;
}
console.log(`\nAPI base rewritten in ${rewritten} bundle file(s)`);

const strays = textFiles.filter((f) => readFileSync(f, 'utf8').includes('localhost:3001'));
if (strays.length > 0) {
  console.error('localhost:3001 still referenced by:', strays.join('\n  '));
  process.exit(1);
}

// ---- 3. API assets: data with demo image URLs + pre-rendered image sizes ----------------
// The backend resizes on the fly with sharp; the demos get static files instead, so the
// Worker only re-implements the JSON semantics (API-CONTRACT.md) and serves these verbatim.
const requireFromBackend = createRequire(join(repo, 'Backend', 'package.json'));
const sharp = requireFromBackend('sharp');

const data = JSON.parse(readFileSync(join(repo, 'shared-data', 'MOCK_DATA.json'), 'utf8'));
const demoImage = (url) => {
  const m = /\/images\/(product-\d+)\.jpg\?size=(\w+)/.exec(url ?? '');
  return m ? `${API_DEMO}/images/${m[1]}-${m[2]}.jpg` : url;
};
for (const p of data) {
  p.image_url = demoImage(p.image_url);
  p.thumbnail_url = demoImage(p.thumbnail_url);
}
const assetsDir = join(treeRoot, 'api-assets');
mkdirSync(join(assetsDir, 'images'), { recursive: true });
writeFileSync(join(assetsDir, 'data.json'), JSON.stringify(data));

// Same parameters as Backend/src/server.ts /images/:filename
const variants = [
  ['thumbnail', 80, 80],
  ['medium', 400, 90],
];
const srcImages = readdirSync(join(repo, 'Backend', 'public', 'images')).filter((f) => f.endsWith('.jpg'));
for (const f of srcImages) {
  const name = f.replace(/\.jpg$/, '');
  for (const [size, px, quality] of variants) {
    await sharp(join(repo, 'Backend', 'public', 'images', f))
      .resize(px, px, { fit: 'cover' })
      .jpeg({ quality })
      .toFile(join(assetsDir, 'images', `${name}-${size}.jpg`));
  }
}
console.log(`api-assets: data.json (${data.length} records) + ${srcImages.length * variants.length} images`);

// ---- 4. the contract the Worker is written against --------------------------------------
writeFileSync(join(treeRoot, 'API-CONTRACT.md'), `# Demo API contract — \`${API_DEMO}\`

The nine demo apps under \`${DEMO_ROUTE}/<framework>/\` fetch from \`${API_DEMO}\` (same-origin;
no CORS needed). The Worker must reproduce the benchmark backend's semantics
(\`Backend/src/server.ts\` in FrontEndComparison) exactly as below. \`api-assets/\` beside this file
holds everything it serves: \`data.json\` (the 200 products of \`shared-data/MOCK_DATA.json\`, with
\`image_url\`/\`thumbnail_url\` already rewritten to the static files below) and
\`images/product-<n>-{thumbnail,medium}.jpg\` (pre-rendered with the backend's sharp parameters:
thumbnail 80×80 q80, medium 400×400 q90 — the only two sizes the data references).

## GET \`${API_DEMO}/products\`
Query params (all optional): \`category\` (string; \`all\` or absent = no filter, otherwise
case-insensitive **substring** match on \`product.category\`), \`search\` (case-insensitive substring
match on \`product_name\` OR \`category\`), \`skip\` (default \`0\`), \`limit\` (default \`50\`).
Order of operations: filter by category, then search, then \`slice(skip, skip + limit)\`.
Response: \`{ "products": [...], "total": <count AFTER filters, before paging>, "skip": <number>, "limit": <number> }\`.
The apps request \`?category=all&limit=<pageSize>&skip=<page*pageSize>\` and read \`products\` + \`total\`;
all column filtering beyond that is client-side.
Headers the backend sends (match for parity): \`Cache-Control: public, max-age=300\`,
\`ETag: "products-<category>-<skip>-<limit>"\`.

## GET \`${API_DEMO}/products/:id\`
\`String(product.id) === id\` lookup. 200 with the raw product record, or 404
\`{ "error": "Product not found" }\`. Headers: \`Cache-Control: public, max-age=300\`, \`ETag: "product-<id>"\`.

## GET \`${API_DEMO}/products/:id/adjacent\`
Position of \`id\` in data order. Response
\`{ "previousId": <id|null>, "nextId": <id|null>, "currentIndex": <1-based>, "total": <count> }\`;
404 \`{ "error": "Product not found" }\` when absent. \`Cache-Control: public, max-age=300\`.

## GET \`${API_DEMO}/categories\`
\`{ "categories": [<distinct product.category values, sorted>] }\`.

## GET \`${API_DEMO}/images/product-<n>-<size>.jpg\`
Static files from \`api-assets/images/\`, \`Content-Type: image/jpeg\`,
\`Cache-Control: public, max-age=31536000, immutable\`. No on-the-fly resizing: the backend's
\`?size=\` query parameter does not exist here because the URLs in \`data.json\` already name the
pre-rendered variant.

## Not needed
\`/health\`, the \`small\`/\`large\`/full image sizes, and POST/PUT anything — the apps are read-only.
`);

// ---- summary ----------------------------------------------------------------------------
const treeSize = (function du(dir) {
  let bytes = 0;
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    bytes += e.isDirectory() ? du(p) : statSync(p).size;
  }
  return bytes;
})(treeRoot);
console.log(`\nDemo tree ready: ${treeRoot}  (${(treeSize / 1024 / 1024).toFixed(1)} MB)`);
console.log(`Copy demo-dist/demos/ into the blog's static root; write the Worker against ${API_DEMO} per API-CONTRACT.md.`);
