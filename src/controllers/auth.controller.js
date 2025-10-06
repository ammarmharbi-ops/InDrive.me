import jwt from 'jsonwebtoken';
import { generateOTP } from '../utils/otp.js';
import { sendEmail } from '../utils/mailProvider.js';
import { sendWhatsAppOTP } from '../utils/smsProvider.js';

const FIVE_MINUTES = 5 * 60 * 1000;
const DEFAULT_JWT_SECRET = 'inDrive.me-temp-secret';

export const requestOTP = async (req, res, next) => {
  try {
    const models = req.app.get('models');   // ✅ نسحب النماذج من app
    const { OTP } = models;

    const { phone, via = 'whatsapp', email } = req.body || {};

    if (!phone) {
      return res.status(400).json({ message: 'Phone is required' });
    }

    if ((via === 'email' || via === 'both') && !email) {
      return res.status(400).json({ message: 'Email is required for email OTP' });
    }

    const code = generateOTP(4); // ✅ 4 خانات فقط
    const expiresAt = new Date(Date.now() + FIVE_MINUTES);

    await OTP.create({
      phone,
      code,
      expiresAt,
      attempts: 0,
      consumed: false
    });

    // ✨ حالات الإرسال
    if (via === 'email') {
      await sendEmail(email, 'InDrive.me OTP Verification', `<p>رمز التحقق الخاص بك هو ${code}</p>`);
    } else if (via === 'whatsapp') {
      await sendWhatsAppOTP(phone, `رمز التحقق الخاص بك هو ${code}`);
    } else if (via === 'both') {
      await sendWhatsAppOTP(phone, `رمز التحقق الخاص بك هو ${code}`);
      await sendEmail(email, 'InDrive.me OTP Verification', `<p>رمز التحقق الخاص بك هو ${code}</p>`);
    }

    return res.json({ ok: true });
  } catch (error) {
    return next(error);
  }
};

export const verifyOTP = async (req, res, next) => {
  try {
    const models = req.app.get('models');   // ✅ نسحب النماذج من app
    const { OTP, User } = models;

    const { phone, code, role = 'rider' } = req.body || {};

    if (!phone || !code) {
      return res.status(400).json({ message: 'Phone and code are required' });
    }

    const otpRecord = await OTP.findOne({
      where: { phone, consumed: false },
      order: [['createdAt', 'DESC']]
    });

    if (!otpRecord) {
      return res.status(400).json({ message: 'OTP invalid' });
    }

    if (new Date() > otpRecord.expiresAt) {
      await otpRecord.update({ consumed: true });
      return res.status(400).json({ message: 'OTP expired' });
    }

    const normalizedCode = String(code).padStart(4, '0');

    if (otpRecord.code !== normalizedCode) {
      await otpRecord.update({ attempts: otpRecord.attempts + 1 });
      return res.status(400).json({ message: 'OTP invalid' });
    }

    await otpRecord.update({ consumed: true });

    let user = await User.findOne({ where: { phone } });

    if (!user) {
      user = await User.create({ phone, role, status: 'active', language: 'ar' });
    } else if (user.role !== role && role !== 'rider') {
      user = await user.update({ role });
    }

    const secret = process.env.JWT_SECRET || DEFAULT_JWT_SECRET;
    const token = jwt.sign(
      {
        id: user.id,
        phone: user.phone,
        role: user.role
      },
      secret,
      { expiresIn: '7d' }
    );

    return res.json({ token, user });
  } catch (error) {
    return next(error);
  }
};

export default {
  requestOTP,
  verifyOTP
};
