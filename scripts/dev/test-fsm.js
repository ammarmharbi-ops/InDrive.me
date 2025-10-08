// scripts/dev/test-fsm.js
import { io } from "socket.io-client";

const SOCKET_URL = process.env.SOCKET_URL || "http://localhost:3000";
const DRIVER_TOKEN =
  process.env.DRIVER_TOKEN ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6ImRjYjE1N2RjLTdhZTItNGVhNS05NWU0LTA0NjI3ZjdiNzIzMCIsInBob25lIjoiKzk3NDcwMDU1MDEyIiwicm9sZSI6ImRyaXZlciIsImlhdCI6MTc1OTYzNzMzMiwiZXhwIjoxNzYwMjQyMTMyfQ.m7slLzEkt2Qj7gH9OY2uHVa6kpu6cRYBumz8ScPBwNA";

const TRIP_ID =
  process.env.TRIP_ID || "75fed192-b6cc-4396-810f-e7d12487b7c6"; // من العرض المقبول (Offer accepted)

const socket = io(SOCKET_URL, {
  transports: ["websocket"],
  auth: { token: DRIVER_TOKEN },
  reconnection: false,
});

socket.on("connect", () => {
  console.log("✅ connected as driver:", socket.id);

  // محاولة إرسال حالة خاطئة: completed قبل ongoing
  socket.emit(
    "trip:status:update",
    { trip_id: TRIP_ID, status: "completed" },
    (ack) => {
      console.log("ACK:", ack);
      process.exit(0);
    }
  );
});

socket.on("connect_error", (err) => {
  console.error("❌ connect_error:", err?.message || err);
  process.exit(1);
});

socket.on("error", (err) => {
  console.error("❌ socket error:", err);
});

socket.on("trip:error", (payload) => {
  console.error("trip:error:", payload);
});
