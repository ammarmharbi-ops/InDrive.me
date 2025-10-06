import dotenv from 'dotenv';
import twilio from 'twilio';

dotenv.config();

export const sendWhatsAppOTP = async (phone, text) => {
  const { TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_WHATSAPP_FROM } = process.env;

  if (!TWILIO_ACCOUNT_SID || !TWILIO_AUTH_TOKEN || !TWILIO_WHATSAPP_FROM) {
    console.log('[DEV] WhatsApp OTP ->', phone, text);
    return { dev: true };
  }

  const client = twilio(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN);
  const from = TWILIO_WHATSAPP_FROM.startsWith('whatsapp:')
    ? TWILIO_WHATSAPP_FROM
    : `whatsapp:${TWILIO_WHATSAPP_FROM}`;
  const to = phone.startsWith('whatsapp:') ? phone : `whatsapp:${phone}`;

  return client.messages.create({
    from,
    to,
    body: text,
  });
};
