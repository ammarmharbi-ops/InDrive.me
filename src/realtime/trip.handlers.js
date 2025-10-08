// src/realtime/trip.handlers.js
// تعديل شامل: دعم البحث المرن عن الرحلة والتأكد من FSM الصحيح

import { getModels } from './models.helper.js';

const ALLOWED_STATUSES = ['on_the_way', 'ongoing', 'completed'];
const ALLOWED_FROM = {
  on_the_way: ['created', 'assigned', 'pending'],
  ongoing: ['on_the_way'],
  completed: ['ongoing'], // 🔒 لا قفزة مباشرة من on_the_way أو created
};

export function registerTripHandlers(io, socket) {
  socket.on('trip:status:update', async (payload = {}, ack) => {
    try {
      // 1️⃣ تأكيد الصلاحية
      if (socket.user?.role !== 'driver')
        throw new Error('Driver role required to update trip status');

      const { Trip, Offer, RideRequest } = getModels();
      if (!Trip) throw new Error('Trip model unavailable');

      // 2️⃣ التقاط البيانات من payload
      const tripId = payload.trip_id ?? payload.tripId;
      const status = payload.status;
      if (!tripId || !status)
        throw new Error('trip_id (or tripId) and status are required');

      if (!ALLOWED_STATUSES.includes(status))
        throw new Error(`Unsupported trip status: ${status}`);

      // 3️⃣ البحث عن الرحلة (مرن)
      let trip = await Trip.findByPk(String(tripId)).catch(() => null);
      if (!trip)
        trip = await Trip.findOne({ where: { id: String(tripId) } }).catch(
          () => null
        );
      if (!trip) throw new Error(`Trip not found for ID ${tripId}`);

      // 4️⃣ جلب العرض المرتبط إن وُجد
      let offer = null;
      if (typeof trip.getOffer === 'function')
        offer = await trip.getOffer().catch(() => null);

      // fallback
      if (!offer && Offer)
        offer = await Offer.findOne({
          where: { ride_request_id: trip.ride_request_id },
        }).catch(() => null);

      if (!offer) {
        console.warn('⚠️ Trip found but no offer linked:', tripId);
      }

      // 5️⃣ تحقق من أن السائق هو صاحب الرحلة
      if (
        offer &&
        String(offer.driver_id ?? offer.driverId) !== String(socket.user.id)
      ) {
        throw new Error('You are not allowed to update this trip');
      }

      // 6️⃣ تحقق من حالة FSM
      const currentStatus =
        trip.status ??
        (typeof trip.get === 'function' ? trip.get('status') : undefined);

      const allowedFrom = ALLOWED_FROM[status] || [];
      if (!allowedFrom.includes(currentStatus)) {
        throw new Error(
          `Invalid transition: cannot go from ${currentStatus} to ${status}`
        );
      }

      // 7️⃣ تحديث الحقول الزمنية
      if (status === 'on_the_way' && !trip.on_the_way_at)
        trip.on_the_way_at = new Date();
      if (status === 'ongoing' && !trip.ongoing_at)
        trip.ongoing_at = new Date();
      if (status === 'completed' && !trip.completed_at)
        trip.completed_at = new Date();

      // 8️⃣ حفظ وتحديث الحالة
      trip.status = status;
      await trip.save();

      // 9️⃣ إرسال تحديث للراكب
      let riderId = null;
      if (RideRequest && trip.ride_request_id) {
        const rideReq = await RideRequest.findByPk(trip.ride_request_id);
        riderId = rideReq?.rider_id;
      } else if (offer?.rider_id) {
        riderId = offer.rider_id;
      }

      if (riderId) {
        io.to(`rider:${String(riderId)}`).emit('trip:status:broadcast', {
          trip_id: String(trip.id),
          status: trip.status,
        });
      }

      // 10️⃣ الردّ للسائق
      const tripJson = trip.toJSON ? trip.toJSON() : trip;
      if (typeof ack === 'function') ack({ success: true, trip: tripJson });
    } catch (error) {
      console.error('❌ trip:status:update error:', error.message);
      if (typeof ack === 'function') ack({ error: error.message });
      else socket.emit('error', { message: error.message });
    }
  });
}

export default registerTripHandlers;
