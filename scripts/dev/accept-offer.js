// scripts/dev/accept-offer.js
// Rider accepts OFFER_ID via REST → creates Trip

import 'dotenv/config';

const HTTP_BASE  = process.env.HTTP_BASE  || "http://localhost:3000";
const API_PREFIX = process.env.API_PREFIX || "/api/v1";

const token    = process.env.RIDER_JWT;
const OFFER_ID = process.env.OFFER_ID;

if (!token)    { console.error("Set RIDER_JWT to a valid token."); process.exit(1); }
if (!OFFER_ID) { console.error("Set OFFER_ID in your env (.env) before running this script."); process.exit(1); }

// role check
try {
  const b64 = token.split(".")[1];
  const p = JSON.parse(Buffer.from(b64, "base64url").toString("utf8"));
  if (p?.role !== "rider") {
    console.error(`A RIDER JWT is required. Current role: "${p?.role}".`);
    process.exit(1);
  }
} catch {
  console.error("Invalid RIDER_JWT format");
  process.exit(1);
}

const ts = () => new Date().toISOString();

async function acceptOffer() {
  const url = `${HTTP_BASE}${API_PREFIX}/offers/${encodeURIComponent(OFFER_ID)}/accept`;
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${token}`,
    },
  });
  const text = await res.text();
  if (!res.ok) {
    console.error(`[${ts()}] accept-offer failed:`, res.status, text);
    process.exit(1);
  }
  let json;
  try { json = JSON.parse(text); } catch { json = { raw: text }; }

  console.log(`[${ts()}] Offer accepted →`, JSON.stringify(json));
  const tripId = json?.trip?.id || json?.trip_id || json?.id || null;
  if (tripId) {
    console.log(`\n>>> Trip created. (trip_id: ${tripId})`);
  } else {
    console.log("Trip id not detected; check the JSON above.");
  }
}

acceptOffer().catch((e) => {
  console.error("acceptOffer error:", e);
  process.exit(1);
});
