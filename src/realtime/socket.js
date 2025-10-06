import { Server as SocketIOServer } from 'socket.io';
import jwt from 'jsonwebtoken';

import { registerPresenceHandlers } from './presence.handlers.js';
import { registerRideOfferHandlers, setRideOfferIO } from './ride-offer.handlers.js';
import { registerTripHandlers } from './trip.handlers.js';

const DEFAULT_ORIGINS = ['*'];

function extractToken(handshake) {
  const authToken = handshake?.auth?.token;
  if (authToken) return authToken;

  const header = handshake?.headers?.authorization || handshake?.headers?.Authorization;
  if (!header) return null;

  const [scheme, token] = header.split(' ');
  if (scheme && scheme.toLowerCase() === 'bearer' && token) return token.trim();
  return null;
}

export function initSocket({ server, jwtSecret }) {
  const corsOrigins = process.env.SOCKET_ORIGINS
    ? process.env.SOCKET_ORIGINS.split(',').map((o) => o.trim()).filter(Boolean)
    : DEFAULT_ORIGINS;

  const io = new SocketIOServer(server, {
    cors: { origin: corsOrigins },
  });

  setRideOfferIO(io);

  io.use(async (socket, next) => {
    try {
      const token = extractToken(socket.handshake);
      if (!token) return next(new Error('Authentication token missing'));
      const decoded = jwt.verify(token, jwtSecret);
      if (!decoded?.id || !decoded?.role) return next(new Error('Invalid authentication payload'));
      socket.user = { id: String(decoded.id), role: decoded.role };
      return next();
    } catch {
      return next(new Error('Unauthorized'));
    }
  });

  io.on('connection', (socket) => {
    const { id, role } = socket.user;

    if (role === 'driver') socket.join(`driver:${id}`);
    else if (role === 'rider') socket.join(`rider:${id}`);

    registerPresenceHandlers(io, socket);
    registerRideOfferHandlers(io, socket);
    registerTripHandlers(io, socket);

    socket.emit('socket:ready', { id, role });
  });

  return io;
}

export default initSocket;
