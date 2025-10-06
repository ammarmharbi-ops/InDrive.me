import { Sequelize } from 'sequelize';
import dotenv from 'dotenv';
import initModels from '../models/index.js';  // ✅ استدعاء initModels بشكل صحيح

dotenv.config();

// إنشاء instance من Sequelize
const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: process.env.DB_STORAGE || './indrive.sqlite',
  logging: console.log, // غيّرها إلى false في الإنتاج
  retry: {
    max: 5 // إعادة المحاولة 5 مرات إذا القاعدة كانت مقفولة
  }
});

// تفعيل WAL mode لتحسين الأداء (اختياري)
(async () => {
  try {
    await sequelize.query('PRAGMA journal_mode=WAL;');
    console.log('✅ SQLite set to WAL mode.');
  } catch (err) {
    console.error('⚠️ Failed to set WAL mode:', err.message);
  }
})();

// ✅ تهيئة النماذج (لكن لا نصدّرها كـ default حتى لا نخسر instance)
const models = initModels(sequelize);

// ✅ نصدر كلاً من sequelize والموديلات
export { sequelize, models };

// ✅ نحتفظ بـ sequelize كـ default (حتى باقي الملفات تستورده بسهولة)
export default sequelize;
