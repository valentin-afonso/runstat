/**
 * Post-build step: generates dist/client/sw.js once TanStack Start has prerendered the SPA shell.
 * Run by `pnpm build` after `vite build`.
 */
import { createHash } from 'node:crypto'
import { readdir, readFile } from 'node:fs/promises'
import path from 'node:path'
import { build } from 'esbuild'

const root = path.resolve(import.meta.dirname, '..')
const clientDir = path.join(root, 'dist', 'client')
const swSource = path.join(root, 'src', 'sw', 'sw.ts')

/** Files served from dist/client that must not be precached. */
const EXCLUDED = [
  /^sw\.js$/,
  /\.map$/,
  /^_headers$/,
  /^_redirects$/,
  /^\.assetsignore$/,
  /^\.vite\//,
]

async function listFiles(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { recursive: true, withFileTypes: true })
  return entries
    .filter((entry) => entry.isFile())
    .map((entry) =>
      path.relative(dir, path.join(entry.parentPath, entry.name)).split(path.sep).join('/'),
    )
    .sort()
}

function sha256(data: string | Buffer): string {
  return createHash('sha256').update(data).digest('hex')
}

const files = (await listFiles(clientDir)).filter((file) => !EXCLUDED.some((re) => re.test(file)))
if (!files.includes('index.html')) {
  throw new Error('dist/client/index.html is missing: the SPA shell was not prerendered')
}

// The shell is cached under "/" (Cloudflare redirects /index.html to /, and a redirected response
// cannot answer a navigation in Safari).
const precache = files.map((file) => (file === 'index.html' ? '/' : `/${file}`))

// The version changes whenever any precached byte or the worker source changes.
const fingerprint = createHash('sha256')
for (const file of files) {
  fingerprint.update(file)
  fingerprint.update(sha256(await readFile(path.join(clientDir, file))))
}
fingerprint.update(await readFile(swSource))
const version = fingerprint.digest('hex').slice(0, 12)

await build({
  entryPoints: [swSource],
  outfile: path.join(clientDir, 'sw.js'),
  bundle: true,
  format: 'iife',
  target: 'es2022',
  minify: true,
  define: {
    __PRECACHE__: JSON.stringify(precache),
    __VERSION__: JSON.stringify(version),
  },
  logLevel: 'warning',
})

console.log(`sw.js: version ${version}, ${precache.length} precached files`)
