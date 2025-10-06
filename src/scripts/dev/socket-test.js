import { io } from 'socket.io-client';

const serverUrl = process.env.SOCKET_URL || 'http://localhost:3000';
const token = process.env.SOCKET_TOKEN;

if (!token) {
  console.error('Please provide SOCKET_TOKEN environment variable with a valid JWT');
  process.exit(1);
}

const socket = io(serverUrl, {
  auth: { token },
  transports: ['websocket'],
});

socket.on('connect', () => {
  console.log('Connected to socket server', socket.id);
});

socket.on('connect_error', (error) => {
  console.error('Connection error', error.message);
});

const interestingEvents = [
  'ride:new',
  'offer:accepted',
  'offer:closed',
  'trip:status:broadcast',
  'driver:presence',
  'driver:offline',
];

for (const event of interestingEvents) {
  socket.on(event, (payload) => {
    console.log(`[${event}]`, JSON.stringify(payload));
  });
}

setInterval(() => {
  if (socket.connected) {
    socket.emit('ping', Date.now());
  }
}, 10000);
