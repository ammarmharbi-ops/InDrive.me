// app.js
import express from 'express';
import cors from 'cors';
import routes from './routes/index.js';
import errorHandler from './middlewares/errorHandler.js';
import { sendMail } from './utils/mailProvider.js'; // لا بأس باستيراده هنا

const app = express();

/**
 * CORS
 * يسمح للأصول الموجودة في HTTP_CORS_ORIGINS (قائمة مفصولة بفواصل)
 * ويسمح أيضاً بطلبات بدون Origin (مثل curl/Insomnia).
 */
const allowedOrigins = (process.env.HTTP_CORS_ORIGINS || '')
  .split(',')
  .map(s => s.trim())
  .filter(Boolean);

const corsOptions = {
  origin(origin, callback) {
    if (!origin) return callback(null, true); // للسيرفر-سيرفر وcurl
    if (allowedOrigins.length === 0) return callback(null, true); // فتح كلي (تطوير)
    if (allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error('Not allowed by CORS'));
  },
  credentials: true,
};

app.use(cors(corsOptions));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

// Health check
app.get('/health', (req, res) => {
  res.json({ ok: true });
});

/**
 * مسار تجريبي لإرسال بريد للتأكد من SMTP (DEV فقط)
 * لا تفعّله في الإنتاج.
 */
if (process.env.NODE_ENV !== 'production') {
  app.post('/_dev/send-test-email', async (req, res) => {
    try {
      const to = req.body?.to || process.env.SMTP_USER;
      if (!to) {
        return res.status(400).json({ ok: false, error: 'Missing `to` email' });
      }
      const info = await sendMail({
        to,
        subject: 'SMTP Test',
        text: 'OK',
      });
      res.json({ ok: true, id: info.messageId, to });
    } catch (e) {
      res.status(500).json({ ok: false, error: e?.message || String(e) });
    }
  });

  /**
   * 🧭 خريطة الراوتات (DEV فقط) — نسخة أدق
   * تمشي داخل Router الرئيسي (routes) وتعرض كامل المسارات مع البوادئ الحقيقية.
   */
  app.get('/_dev/routes', (req, res) => {
    // حوّل RegExp الماونت لمسار نصّي (يدعم معظم حالات express)
    const toPath = (rx) => {
      if (!rx || rx.fast_slash) return '';
      // محاولات تفكيك شائعة لنمط express
      let s = rx.toString();

      // نمط شائع: /^\/ride\-requests\/?(?=\/|$)/i
      const m = s.match(/^\/\^\(\\\/\)\?\(\?:\(\?:\(\?:\\\/\)\?\)((?:\\.|[^\\])+?)\)\\\/\?\(\?=\\\/\|\$\)\/i$/)
             || s.match(/^\/\^\\\/\(\?:\\\/\)\?((?:\\.|[^\\])+?)\\\/\?\(\?=\\\/\|\$\)\/i$/)
             || s.match(/^\/\^\(\?:\\\/\)\?((?:\\.|[^\\])+?)\\\/\?\(\?=\\\/\|\$\)\/i$/);

      s = (m ? m[1] : s)
        .replace(/\\\//g, '/')     // \/ → /
        .replace(/\\\./g, '.')     // \. → .
        .replace(/\(\?:\(\[\^\\\/]\+\?\)\)/g, ':param') // :param تقريبي
        .replace(/\^\??|\$|\/i/g, '');

      if (!s.startsWith('/')) s = '/' + s;
      return s.replace(/\/+$/,''); // شيل الشرط المكرر في النهاية
    };

    const out = [];
    const walk = (stack, base = '') => {
      for (const layer of stack) {
        if (layer.route?.path) {
          const methods = Object.keys(layer.route.methods).map(m => m.toUpperCase()).sort();
          // layer.route.path قد تكون '/' لمسار الجذر داخل الراوتر
          const segment = layer.route.path === '/' ? '' : layer.route.path;
          const full = (base + (segment ? '/' + segment : '')).replace(/\/+/g, '/');
          out.push({ path: full || '/', methods });
        } else if (layer.name === 'router' && layer.handle?.stack) {
          const mount = toPath(layer.regexp);
          const nextBase = (base + (mount ? '/' + mount : '')).replace(/\/+/g, '/');
          walk(layer.handle.stack, nextBase);
        }
      }
    };

    // امشِ داخل راوتر /api/v1
    walk(routes.stack, '/api/v1');

    // فرز + إزالة تكرارات محتملة
    const unique = [];
    const seen = new Set();
    for (const r of out.sort((a,b)=>a.path.localeCompare(b.path))) {
      const key = r.path + '|' + r.methods.join(',');
      if (!seen.has(key)) { seen.add(key); unique.push(r); }
    }

    res.json(unique);
  });
}

// API routes
app.use('/api/v1', routes);

// Error handler يجب أن يكون آخر شيء
app.use(errorHandler);

export default app;
