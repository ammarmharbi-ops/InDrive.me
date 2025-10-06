import dotenv from 'dotenv';
import sequelize from './config/database.js';
import initModels from './models/index.js';

dotenv.config();

(async () => {
  try {
    console.log("⚙️ Connecting to database...");
    await sequelize.authenticate();
    console.log("✅ Connected.");

    // تهيئة الموديلات
    const models = initModels(sequelize);

    // ترتيب الحذف لتجنب مشاكل العلاقات (من الأصغر إلى الأعلى)
    const tables = [
      'Trip',
      'Offer',
      'RideRequest',
      'Vehicle',
      'DriverProfile',
      'RiderProfile',
      'AdminProfile',
      'Suspension',
      'Appeal',
      'OTP',
      'Country',
      'User',
      'Settings'
    ];

    for (const name of tables) {
      const model = models[name];
      if (model && typeof model.destroy === 'function') {
        await model.destroy({ where: {}, truncate: true, cascade: true });
        console.log(`🧹 Cleared table: ${name}`);
      } else {
        console.warn(`⚠️ Model not found or invalid: ${name}`);
      }
    }

    console.log("✅ All tables cleared successfully (data only, schema preserved).");
  } catch (err) {
    console.error("❌ Reset error:", err.message);
  } finally {
    try {
      await sequelize.close();
      console.log("🔒 Database connection closed.");
    } catch {
      console.warn("⚠️ sequelize.close() not available or already closed.");
    }
  }
})();
