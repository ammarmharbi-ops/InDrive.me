/**
 * tests/driver-sim.js
 * محاكي سائق: يتصل بالـ Socket.io ويرسل driver:online ويستقبل ride:new
 * لو تم ضبط AUTO_OFFER_AMOUNT سيقوم تلقائيًا بإرسال offer:create عند وصول ride:new
 */
import 'dotenv/config';
import { io } from 'socket.io-client';

const serverUrl = process.env.SOCKET_URL || 'http://localhost:3000';
const token = process.env.DRIVER_JWT;
const countryId = Number(process.env.COUNTRY_ID || 1);
const lat = Number(process.env.DRIVER_LAT || 25.285);
const lng = Number(process.env.DRIVER_LNG || 51.531);
const autoOfferAmount = process.env.AUTO_OFFER_AMOUNT ? Number(process.env.AUTO_OFFER_AMOUNT) : null;

if (!token) {
  console.error('❌ DRIVER_JWT is missing. Put a valid driver token in env.');
  process.exit(1);
}

const socket = io(serverUrl, {
  auth: { token },
  transports: ['websocket'],
});

socket.on('connect', () => {
  console.log('✅ Driver connected:', socket.id);
  // أعلن تواجدي مع الإحداثيات
  socket.emit('driver:online', { lat, lng, country_id: countryId }, (ack) => {
    console.log('driver:online ack =>', ack);
  });
});

socket.on('connect_error', (err) => {
  console.error('⚠️ Driver connect_error:', err.message);
});

socket.on('socket:ready', (payload) => {
  console.log('socket:ready', payload);
});

// عند وصول طلب رحلة ضمن النطاق
socket.on('ride:new', (ride) => {
  console.log('🟢 [ride:new]', ride);
  if (autoOfferAmount && ride?.id) {
    socket.emit('offer:create', {
      ride_request_id: ride.id,
      amount: autoOfferAmount,
      notes: 'Auto-offer by driver-sim',
    }, (ack) => {
      console.log('offer:create ack =>', ack);
    });
  }
});

socket.on('offer:accepted', (payload) => {
  console.log('✅ [offer:accepted]', payload);
});

socket.on('offer:closed', (payload) => {
  console.log('🟡 [offer:closed]', payload);
});

socket.on('trip:status:broadcast', (payload) => {
  console.log('🚖 [trip:status:broadcast]', payload);
});

// تحديث الموقع كل 5 ثواني (اختياري) — ألغِ التعليق إن احتجت حركة بسيطة
// setInterval(() => {
//   const jitter = () => (Math.random() - 0.5) * 0.0008;
//   const newLat = lat + jitter();
//   const newLng = lng + jitter();
//   socket.emit('driver:location:update', { lat: newLat, lng: newLng });
// }, 5000);
