// scripts/dev/send-driver.js
// Driver goes online + keeps sending location updates
import 'dotenv/config';
import { io } from "socket.io-client";

// ENV
const HTTP_BASE = process.env.HTTP_BASE || "http://localhost:3000";
const SOCKET_URL = process.env.SOCKET_URL || HTTP_BASE;
const token = process.env.DRIVER_JWT || process.env.SOCKET_TOKEN;

const COUNTRY_ID = Number(process.env.COUNTRY_ID || 1);
const DRIVER_LAT = Number(process.env.DRIVER_LAT || 25.285);
const DRIVER_LNG = Number(process.env.DRIVER_LNG || 51.531);

if (!token) {
  console.error("Set DRIVER_JWT (or SOCKET_TOKEN) to a valid DRIVER JWT, then rerun.");
  process.exit(1);
}

let payload;
try {
  const b64 = token.split(".")[1];
  payload = JSON.parse(Buffer.from(b64, "base64url").toString("utf8"));
} catch (e) {
  console.error("Invalid JWT format. Cannot decode payload.");
  process.exit(1);
}
if (payload?.role !== "driver") {
  console.error(`This script is for drivers only. Your token role is "${payload?.role}". Use a DRIVER JWT.`);
  process.exit(1);
}

const ts = () => new Date().toISOString();

const socket = io(SOCKET_URL, {
  transports: ["websocket"],
  auth: { token },
  reconnection: true,
  reconnectionAttempts: Infinity,
  reconnectionDelay: 500,
  timeout: 10000,
});

socket.on("connect", () => {
  console.log(`[${ts()}] Connected: ${socket.id} → ${SOCKET_URL}`);
  socket.emit(
    "driver:online",
    { lat: DRIVER_LAT, lng: DRIVER_LNG, country_id: COUNTRY_ID },
    (ack) => console.log(`[${ts()}] driver:online ack:`, ack)
  );
});

["socket:ready","ride:new","offer:accepted","offer:closed","driver:presence","driver:location","driver:offline","trip:status:broadcast"].forEach(ev=>{
  socket.on(ev,(data)=>{ try{ console.log(`[${ts()}] [${ev}] ${JSON.stringify(data)}`);}catch{console.log(`[${ts()}] [${ev}]`,data);} });
});

socket.on("connect_error",(e)=>console.error(`[${ts()}] connect_error: ${e?.message||e}`));
socket.on("error",(e)=>console.error(`[${ts()}] error:`, typeof e==="string"?e:(e?.message||e)));

setInterval(() => {
  if (!socket.connected) return;
  socket.emit("driver:location:update", {
    lat: DRIVER_LAT + Math.random()/1000,
    lng: DRIVER_LNG + Math.random()/1000,
  });
}, 3000);
