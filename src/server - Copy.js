// server.js
import dotenv from 'dotenv';
import http from 'http';
import app from './app.js';
import { sequelize } from './config/database.js';
import initModels from './models/index.js';

import initSocket from './realtime/socket.js';
import { setModels } from './realtime/models.helper.js';
import { attachRideHooks } from './realtime/ride-offer.handlers.js';

dotenv.config();

const PORT = process.env.PORT || 3000;

// ⬇️ نعلن المتغيرات في المستوى الأعلى ثم نُصدرها (ESM-friendly)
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
    // Make models available to realtime modules
    setModels(models);

    // 4) Sync schema (safe in dev; customize per env)
    await sequelize.sync();
    console.log('✅ Models synced.');

    // 5) Create HTTP server and init Socket.io
    server = http.createServer(app);
    io = initSocket({
      server,
      jwtSecret: process.env.JWT_SECRET || 'secret',
    });

    // 6) Attach Sequelize hooks that emit realtime events
    attachRideHooks();

    // 7) Start listening
    server.listen(PORT, () => {
      console.log(`🚀 Server running (HTTP+Socket.io) on port ${PORT}`);
    });
  } catch (err) {
    console.error('❌ Server init error:', err.message);
    process.exit(1);
  }
})();
