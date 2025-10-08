// src/middlewares/auth.js
// نفس ملفك المرفوع لكنه داخل مجلد middlewares كما تتوقع بقية المسارات

import jwt from 'jsonwebtoken';

function httpError(status, message) {
  const e = new Error(message);
  e.status = status;
  return e;
}

export function auth(allowedRoles = []) {
  const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];

  return (req, res, next) => {
    try {
      const hdr = req.headers.authorization || '';
      const token = hdr.startsWith('Bearer ') ? hdr.slice(7).trim() : null;
      if (!token) throw httpError(401, 'Missing authentication token');

      const payload = jwt.verify(token, process.env.JWT_SECRET || 'secret');

      // تطبيع الحقول لضمان التوافق:
      const userId = payload.uid || payload.id;
      req.user = {
        ...payload,
        id: userId,   // يستخدمه كود Codex
        uid: userId,  // يستخدمه كودك السابق
      };

      // السماح للأدمن بتجاوز الأدوار
      if (roles.length > 0 && req.user.role !== 'admin' && !roles.includes(req.user.role)) {
        throw httpError(403, 'Insufficient role permissions');
      }

      next();
    } catch (err) {
      next(err);
    }
  };
}

// alias لدعم الكود القديم
export const authenticate = auth;

export default auth;
