// scripts/dev/socket-test.js
// Simple Socket.io listener for InDrive.me realtime tests
import 'dotenv/config';
import { io } from 'socket.io-client';

const serverUrl = process.env.SOCKET_URL || 'http://localhost:3000';
const token = process.env.SOCKET_TOKEN;

if (!token) {
  console.error('Please set SOCKET_TOKEN to a valid JWT before running this script.');
  process.exit(1);
}

const socket = io(serverUrl, {
  transports: ['websocket'],
  auth: { token },
  reconnection: true,
  reconnectionAttempts: Infinity,
  reconnectionDelay: 500,
  timeout: 10000,
});

const ts = () => new Date().toISOString();

socket.on('connect', () => {
  console.log(`[${ts()}] Connected: ${socket.id} → ${serverUrl}`);
});

socket.on('disconnect', (reason) => {
  console.log(`[${ts()}] Disconnected: ${reason}`);
});

socket.on('connect_error', (err) => {
  console.error(`[${ts()}] connect_error: ${err?.message || err}`);
});

socket.on('error', (err) => {
  console.error(`[${ts()}] error:`, typeof err === 'string' ? err : (err?.message || err));
});

// Core events we care about during M2 testing
const interestingEvents = [
  'socket:ready',
  'ride:new',
  'offer:new',
  'offer:accepted',
  'offer:closed',
  'trip:status:broadcast',
  'driver:presence',
  'driver:location',
  'driver:offline',
];

for (const event of interestingEvents) {
  socket.on(event, (payload) => {
    try {
      console.log(`[${ts()}] [${event}] ${JSON.stringify(payload)}`);
    } catch {
      console.log(`[${ts()}] [${event}]`, payload);
    }
  });
}

// Optional verbose mode: log any event (can be noisy)
// Enable by: set VERBOSE_ALL=1
if (String(process.env.VERBOSE_ALL || '') === '1') {
  socket.onAny((event, ...args) => {
    try {
      console.log(`[${ts()}] [any:${event}] ${JSON.stringify(args[0])}`);
    } catch {
      console.log(`[${ts()}] [any:${event}]`, ...args);
    }
  });
}

// Keep-alive ping so we can see connectivity over time
setInterval(() => {
  if (socket.connected) {
    socket.emit('ping', Date.now());
  }
}, 10000);
