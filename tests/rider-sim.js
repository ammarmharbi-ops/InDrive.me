/**
 * tests/rider-sim.js
 * محاكي راكب: يتصل بالـ Socket.io ويستقبل offer:new وتحديثات الرحلة.
 */
import 'dotenv/config';
import { io } from 'socket.io-client';

const serverUrl = process.env.SOCKET_URL || 'http://localhost:3000';
const token = process.env.RIDER_JWT;

if (!token) {
  console.error('❌ RIDER_JWT is missing. Put a valid rider token in env.');
  process.exit(1);
}

const socket = io(serverUrl, {
  auth: { token },
  transports: ['websocket'],
});

socket.on('connect', () => {
  console.log('✅ Rider connected:', socket.id);
});

socket.on('connect_error', (err) => {
  console.error('⚠️ Rider connect_error:', err.message);
});

socket.on('socket:ready', (payload) => {
  console.log('socket:ready', payload);
});

socket.on('offer:new', (offer) => {
  console.log('🟢 [offer:new]', offer);
});

socket.on('trip:status:broadcast', (payload) => {
  console.log('🚖 [trip:status:broadcast]', payload);
});

socket.on('offer:closed', (payload) => {
  console.log('🟡 [offer:closed]', payload);
});
