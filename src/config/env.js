// config/env.js
// يحمّل ملف .env من جذر المشروع قبل أي استيراد آخر

import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

// حدّد مسار جذر المشروع (المجلد الذي تشغّل منه `node server.js`)
const __filename = fileURLToPath(import.meta.url);
const __dirname  = path.dirname(__filename);
const rootEnvPath = path.join(process.cwd(), '.env');

// حمّل القيم من .env (مرّة واحدة)
dotenv.config({ path: rootEnvPath });

// أدوات مساعدة لقراءة المتغيّرات بأمان
export const env = (key, def) => {
  const v = process.env[key];
  if ((v === undefined || v === null || v === '') && def === undefined) {
    throw new Error(`Missing required env: ${key}`);
  }
  return v ?? def;
};

export const bool = (key, def = 'false') =>
  String(process.env[key] ?? def).toLowerCase() === 'true';

export const num = (key, def) => {
  const v = process.env[key];
  if (v === undefined || v === null || v === '') {
    return def !== undefined ? Number(def) : undefined;
  }
  const n = Number(v);
  return Number.isFinite(n) ? n : (def !== undefined ? Number(def) : undefined);
};
