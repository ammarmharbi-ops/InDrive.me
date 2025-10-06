import { Op } from 'sequelize';
import sequelize from '../config/database.js';   // ✅ export default

function httpError(status, message) {
  const e = new Error(message);
  e.status = status;
  return e;
}

// 🔹 يقبل snake_case + camelCase
function normalizeOfferBody(body) {
  return {
    rideRequestId: body.ride_request_id ?? body.rideRequestId,
    price: body.price,
    message: body.message
  };
}

export async function createOffer(req, res, next) {
  try {
    if (req.user?.role !== 'driver') throw httpError(403, 'Only drivers can create offers');

    const { rideRequestId, price, message } = normalizeOfferBody(req.body);
    if (!rideRequestId || price === undefined || price === null) {
      throw httpError(400, 'rideRequestId and price are required');
    }

    const { Offer, RideRequest } = req.app.get('models');

    const ride = await RideRequest.findByPk(rideRequestId);
    if (!ride) throw httpError(404, 'Ride request not found');
    if (ride.status !== 'open') throw httpError(400, 'Ride request is not open');
    if (new Date(ride.expiresAt) <= new Date()) throw httpError(400, 'Ride request has expired');

    const offer = await Offer.create({
      rideRequestId,
      price,
      message,
      status: 'pending',
      driverId: req.user.id
    });

    res.status(201).json(offer);
  } catch (err) {
    next(err);
  }
}

export async function acceptOffer(req, res, next) {
  const t = await sequelize.transaction();
  try {
    if (req.user?.role !== 'rider') throw httpError(403, 'Only riders can accept offers');

    const { Offer, RideRequest, Trip } = req.app.get('models');
    const { id } = req.params;

    const offer = await Offer.findByPk(id, {
      include: [{ model: RideRequest, as: 'rideRequest' }],
      transaction: t,
      lock: t.LOCK.UPDATE
    });
    if (!offer) throw httpError(404, 'Offer not found');

    const ride = offer.rideRequest;
    if (!ride) throw httpError(404, 'Associated ride request not found');
    if (ride.riderId !== req.user.id) throw httpError(403, 'Not authorized to accept this offer');
    if (ride.status !== 'open') throw httpError(400, 'Ride request is not open');
    if (new Date(ride.expiresAt) <= new Date()) throw httpError(400, 'Ride request has expired');

    await offer.update({ status: 'accepted' }, { transaction: t });

    await Offer.update(
      { status: 'rejected' },
      { where: { rideRequestId: ride.id, id: { [Op.ne]: offer.id } }, transaction: t }
    );

    await ride.update({ status: 'selected' }, { transaction: t });

    const trip = await Trip.create({ status: 'created', offerId: offer.id }, { transaction: t });

    await t.commit();
    res.status(201).json(trip);
  } catch (err) {
    await t.rollback();
    next(err);
  }
}
