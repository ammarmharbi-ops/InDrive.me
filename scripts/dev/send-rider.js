// scripts/dev/send-rider.js
import 'dotenv/config';
import { io } from 'socket.io-client';

const HTTP_BASE  = process.env.HTTP_BASE  || 'http://localhost:3000';
const API_PREFIX = process.env.API_PREFIX || '/api/v1';
const SOCKET_URL = process.env.SOCKET_URL || HTTP_BASE;
const RIDE_CREATE_PATH = process.env.RIDE_CREATE_PATH || `${API_PREFIX}/rides`;

const RIDER_JWT = process.env.RIDER_JWT;
if (!RIDER_JWT) {
  console.error('Set RIDER_JWT in .env (a valid rider token).');
  process.exit(1);
}

// enforce rider role
try {
  const p = JSON.parse(Buffer.from(RIDER_JWT.split('.')[1], 'base64url').toString('utf8'));
  if (p?.role !== 'rider') {
    console.error(`This script expects a RIDER JWT. Current role: "${p?.role}".`);
    process.exit(1);
  }
} catch {
  console.error('Invalid RIDER_JWT format');
  process.exit(1);
}

// numeric country id (required)
const COUNTRY_ID_RAW = process.env.COUNTRY_ID ?? '1';
const COUNTRY_ID_NUM = Number(COUNTRY_ID_RAW);
if (!Number.isFinite(COUNTRY_ID_NUM)) {
  console.error(`COUNTRY_ID must be numeric. Got "${COUNTRY_ID_RAW}"`);
  process.exit(1);
}

// defaults
const FROM_TEXT  = process.env.FROM_TEXT  || 'Corniche Doha';
const TO_TEXT    = process.env.TO_TEXT    || 'Souq Waqif';
const FROM_LAT   = Number(process.env.PICKUP_LAT  || 25.285);
const FROM_LNG   = Number(process.env.PICKUP_LNG  || 51.531);
const TO_LAT     = Number(process.env.DROPOFF_LAT || 25.301);
const TO_LNG     = Number(process.env.DROPOFF_LNG || 51.515);
const ETA_MIN    = Number(process.env.ESTIMATED_MINUTES || 18);
const PRICE      = Number(process.env.PROPOSED_PRICE    || 20);

const ts = () => new Date().toISOString();

// socket to receive live events (offer:new / trip:status:broadcast, etc.)
const socket = io(SOCKET_URL, {
  transports: ['websocket'],
  auth: { token: RIDER_JWT },
});
socket.on('connect', () => console.log(`[${ts()}] Rider connected: ${socket.id} → ${SOCKET_URL}`));
['socket:ready','offer:new','trip:status:broadcast'].forEach(ev=>{
  socket.on(ev,(d)=>{ try{ console.log(`[${ts()}] [${ev}] ${JSON.stringify(d)}`);}catch{console.log(`[${ts()}] [${ev}]`,d);} });
});
socket.on('connect_error', (e)=>console.error(`[${ts()}] rider connect_error: ${e?.message||e}`));

async function createRide() {
  const url = `${HTTP_BASE}${RIDE_CREATE_PATH}`;
  const payload = {
    from_text: FROM_TEXT,
    to_text: TO_TEXT,
    from_lat: FROM_LAT,
    from_lng: FROM_LNG,
    to_lat: TO_LAT,
    to_lng: TO_LNG,
    estimated_minutes: ETA_MIN,
    proposed_price: PRICE,
    country_id: COUNTRY_ID_NUM,
  };

  console.log(`[${ts()}] 📨 Sending ride request to ${url} ...`);
  console.log(`[${ts()}] Payload: ${JSON.stringify(payload)}`);

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${RIDER_JWT}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  const text = await res.text();
  if (!res.ok) {
    console.error(`[${ts()}] ❌ create ride failed: ${res.status} ${text}`);
    process.exit(1);
  }

  let json;
  try { json = JSON.parse(text); } catch { json = { raw: text }; }
  console.log(`[${ts()}] ✅ Ride created → ${JSON.stringify(json)}`);

  const rideId = json?.id || json?.ride?.id || json?.ride_id || null;
  if (rideId) {
    console.log(`\n>>> Copy into your .env:\nRIDE_ID=${rideId}\n`);
  } else {
    console.log('Could not detect ride_id automatically. Copy it from the JSON above.');
  }
}

createRide().catch((e)=>{ console.error('createRide error:', e); process.exit(1); });
