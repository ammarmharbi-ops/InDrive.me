// scripts/dev/send-driver.js (or send-driver.mjs)
import { io } from "socket.io-client";

// Env
const url = process.env.SOCKET_URL || "http://localhost:3000";
const token = process.env.SOCKET_TOKEN;

if (!token) {
  console.error("Set SOCKET_TOKEN to a valid DRIVER JWT, then rerun.");
  process.exit(1);
}

// Decode payload just to validate role before connecting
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

console.log("Driver token OK. driver_id =", payload?.id);

// Connect socket
const socket = io(url, {
  transports: ["websocket"],
  auth: { token },
  reconnection: true,
  reconnectionAttempts: Infinity,
  reconnectionDelay: 500,
  timeout: 10000,
});

const ts = () => new Date().toISOString();

socket.on("connect", () => {
  console.log(`[${ts()}] Connected: ${socket.id} → ${url}`);

  // 1) Go online + join country room
  socket.emit(
    "driver:online",
    { lat: 25.285, lng: 51.531, country_id: 1 },
    (ack) => console.log(`[${ts()}] driver:online ack:`, ack)
  );
});

socket.on("connect_error", (err) => {
  console.error(`[${ts()}] connect_error: ${err?.message || err}`);
});

socket.on("error", (err) => {
  console.error(`[${ts()}] error:`, typeof err === "string" ? err : (err?.message || err));
});

// Watch key events
const events = [
  "socket:ready",
  "ride:new",
  "offer:accepted",
  "offer:closed",
  "driver:presence",
  "driver:location",
  "driver:offline",
];
for (const ev of events) {
  socket.on(ev, (data) => {
    try {
      console.log(`[${ts()}] [${ev}] ${JSON.stringify(data)}`);
    } catch {
      console.log(`[${ts()}] [${ev}]`, data);
    }
  });
}

// Send location updates every 3s
setInterval(() => {
  if (!socket.connected) return;
  socket.emit("driver:location:update", {
    lat: 25.285 + Math.random() / 1000,
    lng: 51.531 + Math.random() / 1000,
  });
}, 3000);
