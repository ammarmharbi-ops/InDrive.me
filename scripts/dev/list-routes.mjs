// scripts/dev/list-routes.mjs
import 'dotenv/config';
import path from 'path';
import fs from 'fs';
import { pathToFileURL } from 'url';

function resolveCandidate(p) {
  if (!p) return null;
  const abs = path.isAbsolute(p) ? p : path.resolve(process.cwd(), p);
  return fs.existsSync(abs) ? abs : null;
}

function pickAppPath() {
  // 1) APP_PATH من .env/البيئة (مطلق أو نسبي إلى CWD)
  const fromEnv = resolveCandidate(process.env.APP_PATH || '');
  if (fromEnv) return fromEnv;

  // 2) محاولات شائعة
  const candidates = [
    'src/app.js',
    'app.js',
    'src/server.js',
    'server.js',
    'src/index.js',
    'index.js',
  ].map(p => path.resolve(process.cwd(), p));

  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  return null;
}

const APP_FILE = pickAppPath();
if (!APP_FILE) {
  console.error('❌ Could not locate your Express app. Set APP_PATH env to something like: C:\\Users\\0\\inDrive-me\\src\\app.js');
  process.exit(1);
}

const appMod = await import(pathToFileURL(APP_FILE).href);
const app = appMod.default || appMod.app || appMod;
if (!app?._router?.stack) {
  console.error('❌ Loaded file but could not find Express app/router in:', APP_FILE);
  process.exit(1);
}

function pathFromLayerRegexp(src) {
  if (!src) return '';
  let s = src;
  s = s.replace(/^\^/, '').replace(/\$$/, '');
  s = s.replace(/\\\//g, '/');
  s = s.replace(/\(\?:[^)]*\)/g, '');
  s = s.replace(/\([^)]*\)/g, '');
  s = s.replace(/\[\^?[^]]*\]/g, '');
  s = s.replace(/\?\=.+/g, '');
  s = s.replace(/\.\*\?/g, '');
  s = s.replace(/\?/g, '');
  s = s.replace(/\/+$/, '');
  if (!s.startsWith('/')) s = '/' + s;
  return s || '/';
}

function collect(stack, prefix = '') {
  const out = [];
  for (const layer of stack) {
    if (layer.route?.path) {
      const methods = Object.keys(layer.route.methods || {})
        .map(m => m.toUpperCase())
        .join(',');
      out.push({ methods, path: prefix + layer.route.path });
    } else if (layer.name === 'router' && layer.handle?.stack) {
      const seg = pathFromLayerRegexp(layer.regexp?.source);
      const newPrefix = seg || prefix;
      out.push(...collect(layer.handle.stack, newPrefix));
    }
  }
  return out;
}

const lines = collect(app._router.stack);
const FILTER = (process.env.FILTER || '').toLowerCase();
const printable = lines
  .map(({ methods, path }) => `${methods.padEnd(10)} ${path}`)
  .filter(line => (FILTER ? line.toLowerCase().includes(FILTER) : true))
  .sort();

console.log(`App file: ${APP_FILE}`);
console.log('=== Registered Routes ===');
console.log(printable.join('\n') || '(none)');
