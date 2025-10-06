import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
dotenv.config();

// ✅ payload لازم مفصول بفواصل بين المفاتيح
const payload = {
  id: '0304d2ef-49ee-42c3-8a1b-e27b1445db73',  // ← UUID من جدول users
  role: 'driver',                               // ← أو driver أو admin
  phone: '+97470601123'                        // ← رقم المستخدم
};

// 🔑 وقّع التوكن بنفس المفتاح من ملف .env
const token = jwt.sign(payload, process.env.JWT_SECRET || 'secret', { expiresIn: '7d' });

console.log('✅ Generated Token:\n');
console.log(token);
