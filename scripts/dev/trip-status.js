// scripts/dev/trip-status.js
// Realtime trip/ride timeline watcher (can watch as rider, driver, or both)
// Env:
//   HTTP_BASE=http://localhost:3000
//   API_PREFIX=/api/v1
//   SOCKET_URL=http://localhost:3000
//   RIDER_JWT=ey...   (optional)
//   DRIVER_JWT=ey...  (optional)
//   RIDE_ID=123       (optional filter to highlight specific ride)
//   TRIP_ID=456       (optional filter to highlight specific trip)

import 'dotenv/config';
import { io } from "socket.io-client";

const HTTP_BASE  = process.env.HTTP_BASE  || "http://localhost:3000";
const API_PREFIX = process.env.API_PREFIX || "/api/v1";
const SOCKET_URL = process.env.SOCKET_URL || HTTP_BASE;

const RIDER_JWT  = process.env.RIDER_JWT  || null;
const DRIVER_JWT = process.env.DRIVER_JWT || null;

const FILTER_RIDE_ID = Number(process.env.RIDE_ID || 0) || null;
const FILTER_TRIP_ID = Number(process.env.TRIP_ID || 0) || null;

if (!RIDER_JWT && !DRIVER_JWT) {
  console.error("Provide at least one token: RIDER_JWT and/or DRIVER_JWT");
  process.exit(1);
}

const ts = () => new Date().toISOString();
const s  = (x) => (typeof x === "string" ? x : JSON.stringify(x));

// simple color helpers (works in most terminals)
const C = {
  dim: (x) => `\x1b[2m${x}\x1b[0m`,
  ok: (x)  => `\x1b[32m${x}\x1b[0m`,
  warn: (x)=> `\x1b[33m${x}\x1b[0m`,
  err: (x) => `\x1b[31m${x}\x1b[0m`,
  info:(x) => `\x1b[36m${x}\x1b[0m`,
  tag: (x) => `\x1b[35m${x}\x1b[0m`,
};

// stage mapper for nice labels
const STAGE = {
  CREATED: C.info("CREATED"),
  OFFERED: C.info("OFFERED"),
  ACCEPTED: C.ok("ACCEPTED"),
  ON_THE_WAY: C.ok("ON_THE_WAY"),
  ONGOING: C.ok("ONGOING"),
  COMPLETED: C.ok("COMPLETED"),
  CLOSED: C.dim("CLOSED"),
};

function decodeRole(token) {
  try {
    const p = JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString("utf8"));
    return { id: p?.id, role: p?.role, phone: p?.phone };
  } catch {
    return {};
  }
}

function highlightByFilter(obj = {}) {
  const rideId = Number(obj.ride_request_id || obj.rideId || obj.ride_id || 0) || null;
  const tripId = Number(obj.trip_id || obj.tripId || 0) || null;

  const rideHit = FILTER_RIDE_ID && rideId === FILTER_RIDE_ID;
  const tripHit = FILTER_TRIP_ID && tripId === FILTER_TRIP_ID;

  if (rideHit || tripHit) return true;
  if (!FILTER_RIDE_ID && !FILTER_TRIP_ID) return true; // no filters: show all
  // not matched but still show in dim color
  return false;
}

function logLine(side, tag, payload, stageLabel = "") {
  const head = `[${ts()}] ${C.tag(tag)} ${stageLabel ? `→ ${stageLabel} ` : ""}`;
  const prefix = side ? `${side} ` : "";
  const rideId = payload?.ride_request_id ?? payload?.ride_id ?? payload?.rideId ?? null;
  const tripId = payload?.trip_id ?? payload?.tripId ?? null;
  const offerId = payload?.offer_id ?? payload?.offerId ?? payload?.id ?? null;

  const meta = [
    rideId ? `ride_id=${rideId}` : null,
    offerId ? `offer_id=${offerId}` : null,
    tripId ? `trip_id=${tripId}` : null,
  ].filter(Boolean).join(" ");

  const line = `${prefix}${head}${meta ? `(${meta})` : ""} ${C.dim(s(payload))}`;
  if (!highlightByFilter(payload)) {
    console.log(C.dim(line));
  } else {
    console.log(line);
  }
}

function startWatcher(name, token, expectedRole) {
  if (!token) return;

  const decoded = decodeRole(token);
  if (expectedRole && decoded.role !== expectedRole) {
    console.warn(C.warn(`[${name}] Token role is "${decoded.role}", expected "${expectedRole}". Proceeding anyway.`));
  }

  const socket = io(SOCKET_URL, {
    transports: ["websocket"],
    auth: { token },
    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 500,
    timeout: 10000,
  });

  socket.on("connect", () => {
    console.log(`[${ts()}] ${name} connected: ${socket.id} → ${SOCKET_URL}`);
  });
  socket.on("connect_error", (e) => console.error(`[${ts()}] ${name} connect_error: ${e?.message || e}`));
  socket.on("error", (e) => console.error(`[${ts()}] ${name} error:`, e?.message || e));

  // Common events
  socket.on("socket:ready", (p) => logLine(`[${name}]`, "socket:ready", p));

  // Driver-focused
  socket.on("ride:new",      (p) => logLine(`[${name}]`, "ride:new", p, STAGE.CREATED));
  socket.on("offer:closed",  (p) => logLine(`[${name}]`, "offer:closed", p, STAGE.CLOSED));
  socket.on("driver:presence",(p)=> logLine(`[${name}]`, "driver:presence", p));
  socket.on("driver:location",(p)=> logLine(`[${name}]`, "driver:location", p));
  socket.on("driver:offline",(p) => logLine(`[${name}]`, "driver:offline", p));

  // Rider-focused
  socket.on("offer:new",     (p) => logLine(`[${name}]`, "offer:new", p, STAGE.OFFERED));
  socket.on("offer:accepted",(p) => logLine(`[${name}]`, "offer:accepted", p, STAGE.ACCEPTED));
  socket.on("trip:status:broadcast", (p) => {
    const map = { on_the_way: STAGE.ON_THE_WAY, ongoing: STAGE.ONGOING, completed: STAGE.COMPLETED };
    logLine(`[${name}]`, "trip:status", p, map[p?.status] || C.info((p?.status || "").toUpperCase()));
  });

  return socket;
}

// Start watchers based on provided tokens
const sockets = [];
if (RIDER_JWT)  sockets.push(startWatcher("RIDER",  RIDER_JWT,  "rider"));
if (DRIVER_JWT) sockets.push(startWatcher("DRIVER", DRIVER_JWT, "driver"));

// Keep process alive
setInterval(() => {
  for (const s of sockets) if (s?.connected) s.emit("ping", Date.now());
}, 10000);
