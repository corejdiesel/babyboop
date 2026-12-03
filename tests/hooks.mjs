// Lets `node --test` load app TypeScript as-is: resolves "@/x" to src/x and
// extensionless relative imports to .ts/.tsx. Node strips the types itself.
import { existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const src = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../src');

export async function resolve(spec, ctx, next) {
  let target = spec;
  if (spec.startsWith('@/')) target = pathToFileURL(path.join(src, spec.slice(2))).href;
  else if ((spec.startsWith('./') || spec.startsWith('../')) && ctx.parentURL) target = new URL(spec, ctx.parentURL).href;
  else return next(spec, ctx);
  const file = fileURLToPath(target);
  for (const ext of ['', '.ts', '.tsx', '/index.ts']) {
    if (existsSync(file + ext) && !file.endsWith('/') && (ext || /\.[cm]?[jt]sx?$/.test(file))) return next(pathToFileURL(file + ext).href, ctx);
  }
  return next(spec, ctx);
}
