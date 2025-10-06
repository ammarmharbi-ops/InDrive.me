import dotenv from 'dotenv';
import nodemailer from 'nodemailer';

dotenv.config();

export const sendEmail = async (to, subject, html) => {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;

  if (!SMTP_HOST || !SMTP_PORT || !SMTP_USER || !SMTP_PASS) {
    console.log('[DEV] Email ->', to, subject);
    return { dev: true };
  }

  const port = Number.parseInt(SMTP_PORT, 10);
  const transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port,
    secure: port === 465, // SSL إذا 465
    auth: {
      user: SMTP_USER,
      pass: SMTP_PASS,
    },
    tls: {
      rejectUnauthorized: false // حل مشاكل الشهادات على بعض البيئات
    }
  });

  return transporter.sendMail({
    from: SMTP_USER,
    to,
    subject,
    html,
  });
};
