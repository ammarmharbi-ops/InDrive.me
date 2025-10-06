import { getModels } from './models.helper.js';

const ALLOWED_STATUSES = ['on_the_way', 'ongoing', 'completed'];
const NEXT_STATUS = {
  on_the_way: 'ongoing',
  ongoing: 'completed',
};

export function registerTripHandlers(io, socket) {
  socket.on('trip:status:update', async (payload = {}, ack) => {
    try {
      if (socket.user?.role !== 'driver') throw new Error('Driver role required to update trip status');

      const { Trip, Offer, RideRequest } = getModels();
      if (!Trip || !Offer) throw new Error('Trip models are not available');

      const tripId = payload.trip_id ?? payload.tripId;
      const status = payload.status;

      if (!tripId || !status) throw new Error('trip_id and status are required');
      if (!ALLOWED_STATUSES.includes(status)) throw new Error('Unsupported trip status transition');

      const trip = await Trip.findByPk(String(tripId), { include: [{ model: Offer, as: 'offer' }] });
      if (!trip) throw new Error('Trip not found');

      const offer = trip.offer ?? (typeof trip.getOffer === 'function' ? await trip.getOffer() : null);
      if (!offer) throw new Error('Trip offer not found');

      if (String(offer.driver_id) !== String(socket.user.id)) {
        throw new Error('You are not allowed to update this trip');
      }

      const currentStatus = trip.status ?? (typeof trip.get === 'function' ? trip.get('status') : undefined);
      if (currentStatus === status) {
        if (typeof ack === 'function') ack({ success: true, trip: trip.toJSON ? trip.toJSON() : trip });
        return;
      }

      const expectedNext = NEXT_STATUS[currentStatus];
      if (expectedNext !== status && !(currentStatus === 'on_the_way' && status === 'completed')) {
        throw new Error('Invalid status transition');
      }

      trip.status = status;
      if (payload.completed_at && status === 'completed') {
        trip.completed_at = new Date(payload.completed_at);
      }

      await trip.save();

      const tripJson = trip.toJSON
        ? trip.toJSON()
        : typeof trip.get === 'function'
        ? { ...trip.get(), status: trip.status }
        : { id: tripId, status: trip.status };

      let rideRequest = null;
      if (RideRequest) {
        rideRequest = trip.ride_request_id
          ? await RideRequest.findByPk(String(trip.ride_request_id))
          : (typeof trip.getRideRequest === 'function' ? await trip.getRideRequest() : null);
      }

      const riderId =
        rideRequest?.rider_id ??
        (typeof rideRequest?.get === 'function' ? rideRequest.get('rider_id') : undefined) ??
        offer.rider_id;

      if (riderId) {
        io.to(`rider:${String(riderId)}`).emit('trip:status:broadcast', {
          trip_id: String(tripJson.id ?? tripId),
          status: trip.status,
        });
      }

      if (typeof ack === 'function') ack({ success: true, trip: tripJson });
    } catch (error) {
      if (typeof ack === 'function') ack({ error: error.message });
      else socket.emit('error', { message: error.message });
    }
  });
}

export default registerTripHandlers;