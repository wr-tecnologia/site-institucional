/**
 * Runs after `next build`. The static export also writes the 404 page as out/404/index.html and
 * out/_not-found/index.html, which would make /404/ and /_not-found/ answer 200 with the error page.
 * Only out/404.html is needed (the host serves it for missing paths), so the copies are removed.
 */
import { rm } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const out = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../out')
for (const dir of ['404', '_not-found']) {
  await rm(path.join(out, dir), { recursive: true, force: true })
}
console.log('pruned out/404/ and out/_not-found/')
