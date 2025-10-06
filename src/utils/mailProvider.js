// src/utils/mailProvider.js
import dotenv from 'dotenv';
import nodemailer from 'nodemailer';
import fs from 'node:fs';

dotenv.config();

/**
 * بناء ناقل SMTP مع احترام:
 * - SMTP_HOST / SMTP_PORT / SMTP_USER / SMTP_PASS / SMTP_SECURE
 * - MAIL_FROM (اختياري)
 * - NODE_EXTRA_CA_CERTS (يُفضّل للأمان في شبكات تفحص TLS)
 * - SMTP_REJECT_UNAUTHORIZED=false (اختياري جداً، لا تُفضّل إلا للتشخيص)
 */
function createTransporter() {
  const {
    SMTP_HOST,
    SMTP_PORT,
    SMTP_USER,
    SMTP_PASS,
    SMTP_SECURE,
    SMTP_REJECT_UNAUTHORIZED, // اختياري: "false" لتعطيل التحقق (غير آمن)
  } = process.env;

  // إن لم تكن متوفرة إعدادات SMTP، ارجع ناقل Dev وهمي (يحافظ على سلوكك السابق)
  if (!SMTP_HOST || !SMTP_PORT || !SMTP_USER || !SMTP_PASS) {
    return {
      dev: true,
      async verify() { console.log('[DEV] Mail transport: verify skipped'); },
      async sendMail({ to, subject }) {
        console.log('[DEV] Email ->', to, subject);
        return { dev: true };
      },
    };
  }

  const port = Number.parseInt(SMTP_PORT, 10);
  const secure =
    typeof SMTP_SECURE === 'string'
      ? String(SMTP_SECURE).toLowerCase() === 'true'
      : port === 465;

  // إعداد TLS الآمن عبر جذر خارجي إن توفر
  const tlsOptions = {};
  try {
    const caPath = process.env.NODE_EXTRA_CA_CERTS;
    if (caPath && fs.existsSync(caPath)) {
      tlsOptions.ca = [fs.readFileSync(caPath)];
      // servername مهم لـ SNI
      tlsOptions.servername = SMTP_HOST;
    }
  } catch { /* ignore */ }

  // خيار غير آمن (اختياري) فقط إذا احتجته مؤقتًا:
  if (
    typeof SMTP_REJECT_UNAUTHORIZED === 'string' &&
    String(SMTP_REJECT_UNAUTHORIZED).toLowerCase() === 'false'
  ) {
    tlsOptions.rejectUnauthorized = false;
  }

  return nodemailer.createTransport({
    host: SMTP_HOST,
    port,
    secure,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
    ...(Object.keys(tlsOptions).length ? { tls: tlsOptions } : {}),
  });
}

const transporter = createTransporter();

/** فحص الاتصال بـ SMTP (لا يوقف التطبيق عند فشل الاستدعاء في server.js) */
export async function verifySmtp() {
  if (transporter.dev) {
    console.log('[DEV] Mail transport in dev mode — skipping verify');
    return;
  }
  await transporter.verify();
  const secure =
    typeof process.env.SMTP_SECURE === 'string'
      ? String(process.env.SMTP_SECURE).toLowerCase() === 'true'
      : Number(process.env.SMTP_PORT || 465) === 465;
  console.log(
    '[SMTP] Verified:',
    process.env.SMTP_HOST,
    Number(process.env.SMTP_PORT || 465),
    'secure=',
    secure
  );
}

/**
 * واجهة حديثة مرنة: sendMail({ to, subject, html, text, cc, bcc, from })
 */
export async function sendMail({ to, subject, html, text, cc, bcc, from }) {
  if (transporter.dev) {
    return transporter.sendMail({ to, subject }); // سيطبع [DEV] Email ->
  }
  const fromAddr = from || process.env.MAIL_FROM || process.env.SMTP_USER;
  const info = await transporter.sendMail({
    from: fromAddr,
    to,
    cc,
    bcc,
    subject,
    html,
    text: text || (html ? stripHtml(html) : undefined),
  });
  console.log('[SMTP] Message sent:', info.messageId, '->', to);
  return info;
}

/**
 * توافق خلفي مع الكود القديم لديك:
 * sendEmail(to, subject, html)
 */
export const sendEmail = async (to, subject, html) => {
  return sendMail({ to, subject, html });
};

// أداة بسيطة لتحويل HTML إلى نص (fallback)
function stripHtml(h = '') {
  return String(h).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

// (اختياري) default export
export default { sendMail, sendEmail, verifySmtp };
