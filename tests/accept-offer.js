/**
 * tests/accept-offer.js
 * يقبل عرضًا عبر REST. المسار الافتراضي: POST {BASE_URL}/offers/{id}/accept
 * يمكن تخصيص المسار عبر ACCEPT_PATH_TEMPLATE (مثلاً: /api/offers/{id}/accept)
 */
import 'dotenv/config';

const BASE_URL = process.env.BASE_URL || process.env.SOCKET_URL || 'http://localhost:3000';
const OFFER_ID = process.env.OFFER_ID || process.env.npm_config_offer || process.env.offer || process.env.OFFER;
const RIDER_TOKEN = process.env.RIDER_JWT;
const TEMPLATE = process.env.ACCEPT_PATH_TEMPLATE || '/offers/{id}/accept';

if (!OFFER_ID) {
  console.error('❌ Provide OFFER_ID env (e.g., OFFER_ID=123 node tests/accept-offer.js)');
  process.exit(1);
}
if (!RIDER_TOKEN) {
  console.error('❌ RIDER_JWT missing.');
  process.exit(1);
}

const path = TEMPLATE.replace('{id}', String(OFFER_ID));
const url = `${BASE_URL}${path}`;

async function main() {
  console.log('➡️ Accepting offer:', url);
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${RIDER_TOKEN}`,
    },
    body: JSON.stringify({}),
  });

  const text = await res.text();
  console.log('HTTP', res.status, res.statusText);
  console.log('Body:', text);
}

main().catch((e) => {
  console.error('❌ accept-offer error:', e.message);
  process.exit(1);
});
