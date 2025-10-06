// realtime/presence.handlers.js
// Presence tracking for drivers with socket-bound online state (sourceSid).
// IDs (driver_id, country_id, ride_request_id) are kept as strings (UUID-friendly).

const driversPresence = new Map(); // key: driver_id (string) => { lat, lng, country_id, ts, lastBroadcast, sourceSid, lastUpdateTs }

const BROADCAST_INTERVAL_MS = 2000;

function ensureDriver(socket) {
  if (socket.user?.role !== 'driver') {
    throw new Error('Driver role required');
  }
}

function parseLocation(payload = {}) {
  const lat = Number(payload.lat ?? payload.latitude);
  const lng = Number(payload.lng ?? payload.longitude);
  const countryId = payload.country_id ?? payload.countryId;

  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    throw new Error('Invalid coordinates');
  }
  if (!countryId) {
    throw new Error('country_id is required');
  }

  return {
    lat,
    lng,
    // Keep as string to support alphanumeric IDs / UUIDs
    country_id: String(countryId),
  };
}

function emitPresence(io, presence) {
  const payload = {
    driver_id: presence.driver_id,
    lat: presence.lat,
    lng: presence.lng,
    country_id: presence.country_id,
    ts: presence.ts,
  };
  io.to(`country:${presence.country_id}`).emit('driver:presence', payload);
}

export function getActiveDriversByCountry(countryId) {
  const target = String(countryId);
  const results = [];
  for (const [driverId, presence] of driversPresence.entries()) {
    if (String(presence.country_id) === target) {
      results.push({
        driver_id: driverId,
        lat: presence.lat,
        lng: presence.lng,
        country_id: presence.country_id,
        ts: presence.ts,
      });
    }
  }
  return results;
}

export function registerPresenceHandlers(io, socket) {
  socket.on('driver:online', async (payload = {}, ack) => {
    try {
      ensureDriver(socket);
      const location = parseLocation(payload);

      const presence = {
        driver_id: String(socket.user.id),
        lat: location.lat,
        lng: location.lng,
        country_id: String(location.country_id),
        ts: Date.now(),
        lastBroadcast: 0,
        sourceSid: socket.id, // bind presence to this socket
        lastUpdateTs: 0,
      };

      const previous = driversPresence.get(socket.user.id);
      if (previous?.country_id && previous.country_id !== presence.country_id) {
        socket.leave(`country:${previous.country_id}`);
      }

      driversPresence.set(socket.user.id, presence);
      socket.data.presence = presence;
      socket.join(`country:${presence.country_id}`);
      socket.data.countryRoom = `country:${presence.country_id}`;

      emitPresence(io, presence);

      if (typeof ack === 'function') ack({ success: true, presence });
    } catch (error) {
      if (typeof ack === 'function') ack({ error: error.message });
      else socket.emit('error', { message: error.message });
    }
  });

  socket.on('driver:location:update', async (payload = {}, ack) => {
    try {
      ensureDriver(socket);
      const presence = driversPresence.get(socket.user.id);
      if (!presence) throw new Error('Driver is not online');

      // Simple server-side rate-limit for incoming updates (drop <1.5s)
      const now = Date.now();
      if (presence.lastUpdateTs && now - presence.lastUpdateTs < 1500) {
        if (typeof ack === 'function') return ack({ error: 'rate_limited' });
        return;
      }
      presence.lastUpdateTs = now;

      // If country changed, move rooms (keep IDs as strings)
      if (payload.country_id && String(payload.country_id) !== presence.country_id) {
        socket.leave(`country:${presence.country_id}`);
        presence.country_id = String(payload.country_id);
        socket.join(`country:${presence.country_id}`);
        socket.data.countryRoom = `country:${presence.country_id}`;
      }

      if (payload.lat ?? payload.latitude) presence.lat = Number(payload.lat ?? payload.latitude);
      if (payload.lng ?? payload.longitude) presence.lng = Number(payload.lng ?? payload.longitude);

      presence.ts = Date.now();

      // Optional ride-scoped live tracking
      const rideId = payload.ride_request_id ?? payload.rideId;
      if (rideId) {
        const rideRoom = `ride:${String(rideId)}`;
        socket.join(rideRoom);
        const now2 = Date.now();
        if (now2 - (presence.lastBroadcast ?? 0) >= BROADCAST_INTERVAL_MS) {
          presence.lastBroadcast = now2;
          io.to(rideRoom).emit('driver:location', {
            driver_id: String(socket.user.id),
            ride_request_id: String(rideId),
            lat: presence.lat,
            lng: presence.lng,
            ts: presence.ts,
          });
        }
      }

      driversPresence.set(socket.user.id, presence);
      if (typeof ack === 'function') ack({ success: true, presence });
    } catch (error) {
      if (typeof ack === 'function') ack({ error: error.message });
      else socket.emit('error', { message: error.message });
    }
  });

  socket.on('disconnect', () => {
    if (socket.user?.role !== 'driver') return;
    const presence = driversPresence.get(socket.user.id);
    if (!presence) return;

    // Only mark offline if the socket that goes away is the SAME that set online
    if (presence.sourceSid !== socket.id) return;

    driversPresence.delete(socket.user.id);
    io.to(`country:${presence.country_id}`).emit('driver:offline', {
      driver_id: String(socket.user.id),
      country_id: presence.country_id,
      ts: Date.now(),
    });
  });
}

export default registerPresenceHandlers;
