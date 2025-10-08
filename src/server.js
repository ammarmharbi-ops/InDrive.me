// server.js
import dotenv from 'dotenv';
import http from 'http';
import cors from 'cors';
import app from './app.js';
import { sequelize } from './config/database.js';
import initModels from './models/index.js';

import initSocket from './realtime/socket.js';
import { setModels } from './realtime/models.helper.js';
import { attachRideHooks } from './realtime/ride-offer.handlers.js';

dotenv.config();

let PORT = parseInt(process.env.PORT, 10) || 3000;

// ✅ إعداد قائمة origins المسموح بها للـ REST & Socket.io
const FRONTEND_ORIGINS = (process.env.FRONTEND_ORIGINS ||
  'http://localhost:5173,http://127.0.0.1:5173'
).split(',').map(s => s.trim());

// ✅ إعداد خيارات CORS
const corsOptions = {
  origin(origin, cb) {
    if (!origin) return cb(null, true);
    if (FRONTEND_ORIGINS.includes(origin)) return cb(null, true);
    return cb(new Error(`CORS blocked for origin: ${origin}`));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  optionsSuccessStatus: 204,
};

// ✅ تفعيل CORS في Express
app.use(cors(corsOptions));
// ⚙️ إصلاح path-to-regexp: استخدم Regex بدلاً من '*'
app.options(/.*/, cors(corsOptions)); // للطلبات preflight

// مسار فحص سريع
app.get('/health', (req, res) => {
  res.json({ ok: true, time: new Date().toISOString() });
});

// ⬇️ إعلان المتغيرات العامة (ESM-friendly)
export let io = null;
export let server = null;

(async () => {
  try {
    // 1) DB connection
    await sequelize.authenticate();
    console.log('✅ Database connected.');

    // 2) SQLite WAL (noop for other DBs)
    try {
      await sequelize.query('PRAGMA journal_mode=WAL;');
      console.log('✅ SQLite set to WAL mode.');
    } catch (err) {
      console.warn('⚠️ Failed to set WAL mode:', err.message);
    }

    // 3) Init models & expose
    const models = initModels(sequelize);
    app.set('models', models);
    setModels(models);

    // 4) Sync schema (safe in dev)
    await sequelize.sync();
    console.log('✅ Models synced.');

    // 5) Create HTTP server and init Socket.io (CORS مفعّل هنا أيضًا)
    server = http.createServer(app);
    io = initSocket({
      server,
      jwtSecret: process.env.JWT_SECRET || 'secret',
      cors: {
        origin: FRONTEND_ORIGINS,
        methods: ['GET', 'POST'],
        credentials: true,
        allowedHeaders: ['Authorization'],
      },
    });

    // 🧠 السطر الذكي: إعادة المحاولة تلقائيًا إذا كان المنفذ مستخدم
    server.on('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        console.warn(`⚠️ Port ${PORT} is in use, retrying on port ${++PORT}...`);
        setTimeout(() => {
          server.listen(PORT);
        }, 1000);
      } else {
        console.error('❌ Server error:', err);
        process.exit(1);
      }
    });

    // 6) Attach Sequelize hooks that emit realtime events
    attachRideHooks();

    // 7) Start listening
    server.listen(PORT, () => {
      console.log(`🚀 Server running (HTTP + Socket.io) on port ${PORT}`);
      console.log('🌐 Allowed REST origins:', FRONTEND_ORIGINS);
    });
  } catch (err) {
    console.error('❌ Server init error:', err.message);
    process.exit(1);
  }
})();
