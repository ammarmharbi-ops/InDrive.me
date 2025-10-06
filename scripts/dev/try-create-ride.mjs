// scripts/dev/try-create-ride.mjs
import 'dotenv/config';

const HTTP_BASE  = process.env.HTTP_BASE  || 'http://localhost:3000';
const API_PREFIX = process.env.API_PREFIX || '/api/v1';
const BASE = HTTP_BASE + API_PREFIX;

const RIDER_JWT = process.env.RIDER_JWT;
if (!RIDER_JWT) {
  console.error('Set RIDER_JWT in .env (a valid rider token).');
  process.exit(1);
}

// decode JWT to get rider profile id
let riderPayload = {};
try {
  riderPayload = JSON.parse(Buffer.from(RIDER_JWT.split('.')[1], 'base64url').toString('utf8'));
} catch {
  console.error('Invalid RIDER_JWT format.');
  process.exit(1);
}
const RIDER_ID = riderPayload?.id;

const COUNTRY_ID_RAW = process.env.COUNTRY_ID;
const COUNTRY_ID_NUM = Number(COUNTRY_ID_RAW);
const COUNTRY_ID = Number.isFinite(COUNTRY_ID_NUM) ? COUNTRY_ID_NUM : 1;

const PICKUP_LAT   = Number(process.env.PICKUP_LAT  || 25.285);
const PICKUP_LNG   = Number(process.env.PICKUP_LNG  || 51.531);
const DROPOFF_LAT  = Number(process.env.DROPOFF_LAT || 25.301);
const DROPOFF_LNG  = Number(process.env.DROPOFF_LNG || 51.515);
const EXPIRES_AT   = process.env.EXPIRES_AT || '2030-01-01T00:00:00Z';
const NOTES        = process.env.RIDE_NOTES || 'M2 scripted ride test';

const endpoints = [
  '/ride-requests',
  '/rides',
  '/rides/requests',
  '/requests',
  '/rider/ride-requests',
  '/rider/rides',
];

const payloads = [
  { // our current schema (snake_case)
    pickup_lat: PICKUP_LAT, pickup_lng: PICKUP_LNG,
    dropoff_lat: DROPOFF_LAT, dropoff_lng: DROPOFF_LNG,
    country_id: COUNTRY_ID, notes: NOTES, expires_at: EXPIRES_AT
  },
  { // camelCase
    pickupLat: PICKUP_LAT, pickupLng: PICKUP_LNG,
    dropoffLat: DROPOFF_LAT, dropoffLng: DROPOFF_LNG,
    countryId: COUNTRY_ID, notes: NOTES, expiresAt: EXPIRES_AT
  },
  { // from/to
    from_lat: PICKUP_LAT, from_lng: PICKUP_LNG,
    to_lat: DROPOFF_LAT, to_lng: DROPOFF_LNG,
    country_id: COUNTRY_ID, notes: NOTES, expires_at: EXPIRES_AT
  },
  { // nested
    pickup: { lat: PICKUP_LAT, lng: PICKUP_LNG },
    dropoff: { lat: DROPOFF_LAT, lng: DROPOFF_LNG },
    country_id: COUNTRY_ID, notes: NOTES, expires_at: EXPIRES_AT
  },
  { // snake + rider_id explicit (لو الكونترولر يتوقعه من البودي)
    pickup_lat: PICKUP_LAT, pickup_lng: PICKUP_LNG,
    dropoff_lat: DROPOFF_LAT, dropoff_lng: DROPOFF_LNG,
    country_id: COUNTRY_ID, notes: NOTES, expires_at: EXPIRES_AT,
    rider_id: RIDER_ID
  },
];

function ts(){ return new Date().toISOString(); }

async function tryOnce(path, body) {
  const url = BASE + path;
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${RIDER_JWT}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch { /* keep text */ }

  console.log(`[${ts()}] POST ${url}`);
  console.log(`[${ts()}] Payload: ${JSON.stringify(body)}`);
  console.log(`[${ts()}] → ${res.status} ${res.statusText} ${json ? JSON.stringify(json) : text}\n`);

  if (res.ok) {
    const rideId = json?.id || json?.ride?.id || json?.ride_id || null;
    return { ok: true, url, json, rideId };
  }
  return { ok: false };
}

(async () => {
  for (const ep of endpoints) {
    for (const body of payloads) {
      try {
        const r = await tryOnce(ep, body);
        if (r.ok) {
          console.log(`\n✅ SUCCESS at ${r.url}`);
          if (r.rideId) {
            console.log(`>>> Copy into your .env:\nRIDE_ID=${r.rideId}\n`);
          }
          process.exit(0);
        }
      } catch (e) {
        console.log(`[WARN] request failed (${ep}):`, e.message);
      }
    }
  }
  console.error('\n❌ No endpoint accepted the payloads. Check server logs for which fields are required.');
  process.exit(1);
})();
