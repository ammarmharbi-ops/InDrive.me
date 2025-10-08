const { io } = require('socket.io-client');
const rideId = process.env.RIDE_ID;
if (!rideId) { console.error('ERR: RIDE_ID missing'); process.exit(1); }
const s = io(process.env.BASE || 'http://localhost:3000', {
  transports: ['websocket'],
  auth: { token: process.env.RIDER_JWT }
});
s.on('connect', () => {
  console.log('rider connected', s.id);
  s.emit('rider:ride:subscribe', { ride_id: rideId }, ack => console.log('subscribe ack', ack));
});
s.onAny((evt, ...args) => {
  try { console.log('[rider:*]', evt, JSON.stringify(args[0] ?? args)); }
  catch { console.log('[rider:*]', evt, args); }
});
