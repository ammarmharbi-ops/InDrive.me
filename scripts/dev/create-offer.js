// scripts/dev/create-offer.js
// Driver creates an offer on the given RIDE_ID via websocket
import 'dotenv/config';
import { io } from "socket.io-client";

const HTTP_BASE  = process.env.HTTP_BASE  || "http://localhost:3000";
const SOCKET_URL = process.env.SOCKET_URL || HTTP_BASE;

const token   = process.env.DRIVER_JWT || process.env.SOCKET_TOKEN;
const RIDE_ID = Number(process.env.RIDE_ID || 0);
const AMOUNT  = Number(process.env.AMOUNT  || 20);
const MSG     = process.env.OFFER_MESSAGE || "I can arrive in 6 min";

if (!token)  { console.error("Set DRIVER_JWT (or SOCKET_TOKEN)"); process.exit(1); }
if (!RIDE_ID){ console.error("Set RIDE_ID in your env (.env) before running this script."); process.exit(1); }

// Role check
try {
  const b64 = token.split(".")[1];
  const p = JSON.parse(Buffer.from(b64, "base64url").toString("utf8"));
  if (p?.role !== "driver") {
    console.error(`A DRIVER JWT is required. Current role: "${p?.role}".`);
    process.exit(1);
  }
} catch {
  console.error("Invalid DRIVER_JWT format");
  process.exit(1);
}

const ts = () => new Date().toISOString();

const socket = io(SOCKET_URL, {
  transports: ["websocket"],
  auth: { token },
});

socket.on("connect", () => {
  console.log(`[${ts()}] Driver connected: ${socket.id}`);
  // ensure online first; country_id is needed for rooms (if not already online elsewhere)
  socket.emit("driver:online", { lat: 25.285, lng: 51.531, country_id: 1 }, () => {
    setTimeout(() => {
      socket.emit("offer:create", {
        ride_request_id: RIDE_ID,
        amount: AMOUNT,
        message: MSG,
      }, (ack) => {
        console.log(`[${ts()}] offer:create ack:`, ack);
        const offerId = ack?.offer?.id || ack?.id || ack?.offer_id || null;
        if (offerId) {
          console.log(`\n>>> Copy this into your .env:\nOFFER_ID=${offerId}\n`);
        }
        // leave a few seconds to receive rider's echo, then exit
        setTimeout(()=>process.exit(0), 1500);
      });
    }, 500);
  });
});

["offer:new","offer:accepted","offer:closed"].forEach(ev=>{
  socket.on(ev,(d)=>{ try{ console.log(`[${ts()}] [${ev}] ${JSON.stringify(d)}`);}catch{console.log(`[${ts()}] [${ev}]`,d);} });
});

socket.on("connect_error",(e)=>console.error(`[${ts()}] connect_error: ${e?.message||e}`));
