// src/resetUsersBackup.js
import dotenv from 'dotenv';
import { sequelize } from './config/database.js';

dotenv.config();

(async () => {
  try {
    console.log('🧩 Connecting to database...');
    await sequelize.authenticate();
    console.log('✅ Connected.');

    // التأكد إن الجدول موجود قبل الحذف
    const [results] = await sequelize.query(`
      SELECT name 
      FROM sqlite_master 
      WHERE type='table' AND name='users_backup';
    `);

    if (results.length === 0) {
      console.log('⚠️ Table "users_backup" does not exist — nothing to clean.');
    } else {
      // حذف جميع البيانات من الجدول
      await sequelize.query('DELETE FROM users_backup;');
      console.log('🧹 Cleared table: users_backup');
    }

    console.log('✅ Done. Database cleaned successfully.');
  } catch (err) {
    console.error('❌ Reset error:', err.message);
  } finally {
    await sequelize.close();
    console.log('🔒 Database connection closed.');
  }
})();
