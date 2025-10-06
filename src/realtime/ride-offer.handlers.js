import { getActiveDriversByCountry } from './presence.handlers.js';
import { haversineKm } from '../utils/geo.js';
import { getModels } from './models.helper.js';

let ioRef = null;
let hooksAttached = false;

export function setRideOfferIO(io) {
  ioRef = io;
}

function num(v) {
  const n = Number(v);
  return Number.isFinite(n) ? n : undefined;
}

function getPickupCoords(ride) {
  const lat =
    num(ride?.pickup_lat) ??
    num(ride?.from_lat) ??
    num(ride?.start_lat) ??
    num(ride?.pickupLat) ??
    num(ride?.fromLat) ??
    num(ride?.startLat);

  const lng =
    num(ride?.pickup_lng) ??
    num(ride?.from_lng) ??
    num(ride?.start_lng) ??
    num(ride?.pickupLng) ??
    num(ride?.fromLng) ??
    num(ride?.startLng);

  return { lat, lng };
}

function resolveGeofenceRadius(ride, country) {
  const rideRadius = Number(
    ride?.geofence_km ?? ride?.geofence_radius_km ?? ride?.radius_km ?? ride?.geofenceKm ?? ride?.radiusKm
  );
  if (Number.isFinite(rideRadius) && rideRadius > 0) return rideRadius;

  const countryRadius = Number(
    country?.driver_geofence_km ??
      country?.ride_geofence_km ??
      country?.geofence_km ??
      country?.geofence_radius_km ??
      country?.default_geo_fence_km
  );
  if (Number.isFinite(countryRadius) && countryRadius > 0) return countryRadius;

  const envRadius = Number(process.env.DEFAULT_GEOFENCE_KM);
  if (Number.isFinite(envRadius) && envRadius > 0) return envRadius;

  return 10;
}

export function registerRideOfferHandlers(io, socket) {
  socket.on('offer:create', async (payload = {}, ack) => {
    try {
      if (socket.user?.role !== 'driver') throw new Error('Driver role required to create offers');

      const { Offer, RideRequest } = getModels();
      if (!Offer || !RideRequest) throw new Error('Ride/Offer models are not available');

      const rideRequestId = String(payload.ride_request_id ?? payload.rideRequestId ?? payload.rideId ?? '');
      if (!rideRequestId) throw new Error('ride_request_id is required');

      const ride = await RideRequest.findByPk(rideRequestId);
      if (!ride) throw new Error('Ride request not found');

      const status = ride.get?.('status') ?? ride.status;
      if (status && status !== 'open') throw new Error('Ride request is not open for offers');

      const expiresAt = ride.get?.('expires_at') ?? ride.expires_at;
      if (expiresAt && new Date(expiresAt) < new Date()) throw new Error('Ride request has expired');

      // توحيد السعر + الحقول الإلزامية للموديل
      const price = Number(payload.price ?? payload.amount);
      if (!Number.isFinite(price)) throw new Error('price/amount is required and must be a number');

      // مرّر كلا التسميتين ليتوافق مع أي تعريف موديل
      const offerAttrs = {
        // إلزاميات موديلك الحالي (camelCase):
        rideRequestId: rideRequestId,
        driverId: String(socket.user.id),
        price,
        // توافق خلفي (snake_case) لو كان الموديل عند البعض بهذه الأسماء:
        ride_request_id: rideRequestId,
        driver_id: String(socket.user.id),
        amount: price,
        // باقي الحقول
        notes: payload.notes ?? payload.message ?? null,
        status: 'pending',
      };

      const offer = await Offer.create(offerAttrs);
      const o = offer.toJSON ? offer.toJSON() : { ...offerAttrs, id: offer.id };

      const riderId =
        ride.get?.('rider_id') ??
        ride.get?.('riderId') ??
        ride.rider_id ??
        ride.riderId;

      if (riderId) io.to(`rider:${String(riderId)}`).emit('offer:new', o);

      socket.join(`ride:${rideRequestId}`);

      if (typeof ack === 'function') ack({ success: true, offer: o });
    } catch (error) {
      if (typeof ack === 'function') ack({ error: error.message });
      else socket.emit('error', { message: error.message });
    }
  });
}

export async function broadcastRideRequest(rideInstance) {
  if (!ioRef || !rideInstance) return;

  const ride = rideInstance.toJSON ? rideInstance.toJSON() : rideInstance;

  const rideCountryId =
    String(ride.country_id ?? ride.countryId ?? ride.get?.('country_id') ?? '') || '';

  const { lat: pickupLat, lng: pickupLng } = getPickupCoords(ride);
  if (!Number.isFinite(pickupLat) || !Number.isFinite(pickupLng)) {
    console.warn('[broadcastRideRequest] Missing pickup coords on ride:', {
      id: ride.id || ride.get?.('id'),
      keys: Object.keys(ride),
    });
    return;
  }

  const { Country } = getModels();
  let country = null;
  try {
    if (Country && rideCountryId) country = await Country.findByPk(String(rideCountryId));
  } catch {
    country = null;
  }

  const geofenceKm = resolveGeofenceRadius(ride, country);
  const activeDrivers = getActiveDriversByCountry(rideCountryId);
  const eligibleRooms = [];

  for (const driver of activeDrivers) {
    const dlat = num(driver.lat);
    const dlng = num(driver.lng);
    if (!Number.isFinite(dlat) || !Number.isFinite(dlng)) continue;

    const distance = haversineKm(pickupLat, pickupLng, dlat, dlng);
    if (distance <= geofenceKm) {
      eligibleRooms.push(`driver:${String(driver.driver_id)}`);
    }
  }

  if (eligibleRooms.length > 0) {
    ioRef.to(eligibleRooms).emit('ride:new', ride);
  } else {
    console.log(`[broadcastRideRequest] No eligible drivers within ${geofenceKm}km for ride ${ride.id} in country ${rideCountryId}`);
  }
}

async function emitOfferAccepted(offerInstance) {
  if (!ioRef || !offerInstance) return;

  const { Trip, RideRequest } = getModels();
  const offer = offerInstance.toJSON ? offerInstance.toJSON() : offerInstance;

  let trip = null;
  if (typeof offerInstance.getTrip === 'function') trip = await offerInstance.getTrip();
  if (!trip && Trip) trip = await Trip.findOne({ where: { offer_id: offer.id } });

  let ride = null;
  if (typeof offerInstance.getRideRequest === 'function') ride = await offerInstance.getRideRequest();
  if (!ride && RideRequest) ride = await RideRequest.findByPk(String(offer.ride_request_id ?? offer.rideRequestId));

  const tripJson = trip?.toJSON ? trip.toJSON() : trip;
  const rideJson = ride?.toJSON ? ride.toJSON() : ride;

  const driverRoom =
    offer.driver_id ?? offer.driverId ? `driver:${String(offer.driver_id ?? offer.driverId)}` : null;
  const rideRoom = rideJson?.id ? `ride:${String(rideJson.id)}` : null;
  const riderRoom =
    rideJson?.rider_id ?? rideJson?.riderId ? `rider:${String(rideJson.rider_id ?? rideJson.riderId)}` : null;
  const countryRoom =
    rideJson?.country_id ?? rideJson?.countryId ? `country:${String(rideJson.country_id ?? rideJson.countryId)}` : null;

  // أبلغ السائق الفائز
  if (driverRoom) {
    ioRef.to(driverRoom).emit('offer:accepted', {
      offer_id: offer.id,
      trip_id: tripJson?.id ?? trip?.id ?? null,
      status: 'accepted'
    });
  }

  // أبلغ الراكب أيضاً
  if (riderRoom) {
    ioRef.to(riderRoom).emit('offer:accepted', {
      offer_id: offer.id,
      trip_id: tripJson?.id ?? trip?.id ?? null,
      status: 'accepted'
    });
  }

  // أغلق المزاد في غرفة الرحلة – باستثناء السائق الفائز
  if (rideRoom) {
    const emitter = driverRoom ? ioRef.to(rideRoom).except(driverRoom) : ioRef.to(rideRoom);
    emitter.emit('offer:closed', {
      ride_request_id: String(rideJson.id),
      offer_id: offer.id,
      reason: 'accepted'
    });
  }

  // إشعار عام اختياري على مستوى الدولة – مع استثناء السائق الفائز أيضاً
  if (countryRoom) {
    const emitter = driverRoom ? ioRef.to(countryRoom).except(driverRoom) : ioRef.to(countryRoom);
    emitter.emit('offer:closed', {
      ride_request_id: String(rideJson.id),
      offer_id: offer.id,
      reason: 'accepted'
    });
  }
}

export function attachRideHooks() {
  if (hooksAttached) return;
  hooksAttached = true;

  const { RideRequest, Offer } = getModels();

  if (RideRequest?.addHook) {
    RideRequest.addHook('afterCreate', async (ride) => {
      try {
        await broadcastRideRequest(ride);
      } catch (error) {
        console.error('Failed to broadcast ride request', error);
      }
    });
  }

  if (Offer?.addHook) {
    Offer.addHook('afterUpdate', async (offer) => {
      try {
        const prevStatus =
          offer._previousDataValues?.status ??
          (typeof offer.previous === 'function' ? offer.previous('status') : undefined);
        const nextStatus = offer.status ?? (typeof offer.get === 'function' ? offer.get('status') : undefined);
        if (prevStatus === nextStatus) return;

        if (nextStatus === 'accepted') {
          await emitOfferAccepted(offer);
          return;
        }

        if (nextStatus && ['cancelled', 'declined'].includes(nextStatus)) {
          const rideId =
            offer.ride_request_id ??
            offer.rideRequestId ??
            (typeof offer.get === 'function' ? offer.get('ride_request_id') : undefined);
          if (rideId && ioRef) {
            ioRef.to(`ride:${String(rideId)}`).emit('offer:closed', {
              ride_request_id: String(rideId),
              offer_id: offer.id ?? (typeof offer.get === 'function' ? offer.get('id') : undefined),
              status: nextStatus,
            });
          }
        }
      } catch (error) {
        console.error('Failed to emit offer update', error);
      }
    });
  }
}

export default registerRideOfferHandlers;
