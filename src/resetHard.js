import sequelize from './config/database.js';
import fs from 'fs';

(async () => {
  try {
    console.log('🧨 HARD RESET started...');
    await sequelize.close();

    // احذف الملف فعليًا لإعادة إنشائه من الصفر
    const dbFile = './indrive.sqlite';
    if (fs.existsSync(dbFile)) {
      fs.unlinkSync(dbFile);
      console.log('🗑️  Deleted old database file.');
    }

    console.log('✅ All data removed. Run "npm run dev" to rebuild schema.');
  } catch (err) {
    console.error('Reset error:', err.message);
  }
})();
