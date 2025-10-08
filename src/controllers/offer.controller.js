// src/controllers/offer.controller.js
// ESM + توافق مع موديلات المشروع الحالية (RideRequest/Offer/Trip)
// يضيف: listRideOffers (Backfill) + يحافظ على createOffer/acceptOffer

import { Op } from 'sequelize';
import sequelize from '../config/database.js'; // ✅ نفس التصدير الافتراضي الموجود لديك

function httpError(status, message) {
  const e = new Error(message);
  e.status = status;
  return e;
}

// 🔹 يقبل snake_case + camelCase
function normalizeOfferBody(body) {
  return {
    rideRequestId: body.ride_request_id ?? body.rideRequestId,
    price: body.price ?? body.amount,
    message: body.message ?? body.notes ?? null
  };
}

/**
 * GET /api/v1/rides/:id/offers?status=pending
 * يسترجع عروض الرحلة (افتراضيًا pending) للراكب مالك الرحلة.
 */
export async function listRideOffers(req, res, next) {
  try {
    const { RideRequest, Offer } = req.app.get('models');
    if (!RideRequest || !Offer) throw httpError(500, 'Models not available');

    const rideId = String(req.params.id ?? '').trim();
    const status = String(req.query.status ?? 'pending').trim();

    if (!rideId) throw httpError(400, 'ride id is required');

    const ride = await RideRequest.findByPk(rideId);
    if (!ride) throw httpError(404, 'Ride request not found');

    // تحقق ملكية الراكب
    const riderId =
      ride.riderId ?? ride.rider_id ?? (typeof ride.get === 'function' ? ride.get('rider_id') : undefined);
    if (String(riderId) !== String(req.user?.id)) {
      throw httpError(403, 'You are not allowed to view offers for this ride');
    }

    // ترتيب بالأحدث؛ نحاول createdAt ثم created_at للتوافق
    const orderField =
      ('createdAt' in (Offer.getAttributes?.() || {})) ? 'createdAt' : 'created_at';

    const offers = await Offer.findAll({
      where: { rideRequestId: rideId, status },
      order: [[orderField, 'DESC']]
    });

    res.json({ data: offers });
  } catch (err) {
    next(err);
  }
}

export async function createOffer(req, res, next) {
  try {
    if (req.user?.role !== 'driver')
      throw httpError(403, 'Only drivers can create offers');

    const { Offer, RideRequest } = req.app.get('models');
    if (!Offer || !RideRequest)
      throw httpError(500, 'Models not available');

    const { rideRequestId: rideReqRaw, price, message } = normalizeOfferBody(req.body);

    // ✅ IDs كسلاسل (UUID)
    const rideRequestId = String(rideReqRaw ?? '').trim();
    const amount = Number(price);

    if (!rideRequestId || !Number.isFinite(amount) || amount <= 0)
      throw httpError(400, 'rideRequestId and price are required');

    const ride = await RideRequest.findByPk(rideRequestId);
    if (!ride) throw httpError(404, 'Ride request not found');

    // ✅ التحقق من الحالة والانتهاء
    const r = ride.toJSON ? ride.toJSON() : ride;
    const expiresAt = r.expiresAt ?? r.expires_at ?? null;
    if (expiresAt && new Date(expiresAt) < new Date())
      throw httpError(400, 'Ride request has expired');

    if (r.status && r.status !== 'open')
      throw httpError(400, 'Ride request is not open');

    // ✅ منع التكرار لنفس السائق على نفس الرحلة
    const existing = await Offer.findOne({
      where: { rideRequestId, driverId: req.user.id },
    });
    if (existing) return res.status(200).json(existing);

    const offer = await Offer.create({
      rideRequestId,
      driverId: req.user.id,
      price: amount,
      message,
      status: 'pending',
    });

    res.status(201).json(offer);
  } catch (err) {
    next(err);
  }
}

export async function acceptOffer(req, res, next) {
  const t = await sequelize.transaction();
  try {
    if (req.user?.role !== 'rider')
      throw httpError(403, 'Only riders can accept offers');

    const { Offer, RideRequest, Trip } = req.app.get('models');
    if (!Offer || !RideRequest || !Trip)
      throw httpError(500, 'Models not available');

    // ✅ IDs كسلاسل (UUID)
    const offerId = String(req.params.offerId ?? req.params.id ?? '').trim();
    if (!offerId) throw httpError(400, 'offerId is required');

    const offer = await Offer.findByPk(offerId, {
      include: [{ model: RideRequest, as: 'rideRequest' }],
      transaction: t,
      lock: t.LOCK.UPDATE,
    });
    if (!offer) throw httpError(404, 'Offer not found');

    const ride = offer.rideRequest;
    if (!ride) throw httpError(404, 'Associated ride request not found');
    if (String(ride.riderId ?? ride.rider_id) !== String(req.user.id))
      throw httpError(403, 'Not authorized to accept this offer');

    // الرحلة ما تزال قابلة للقبول
    const rideStatus = ride.status ?? (typeof ride.get === 'function' ? ride.get('status') : undefined);
    if (rideStatus !== 'open') throw httpError(409, 'Ride request is not open');

    const expiresAt = ride.expiresAt ?? ride.expires_at ?? null;
    if (expiresAt && new Date(expiresAt) <= new Date())
      throw httpError(409, 'Ride request has expired');

    if (offer.status !== 'pending') throw httpError(409, 'Offer is no longer pending');

    // ✅ قبول العرض ورفض غيره
    await offer.update({ status: 'accepted' }, { transaction: t });
    await Offer.update(
      { status: 'rejected' },
      { where: { rideRequestId: ride.id, id: { [Op.ne]: offer.id } }, transaction: t }
    );

    // ✅ تحديث حالة الطلب وإنشاء الرحلة
    await ride.update({ status: 'selected' }, { transaction: t });

    // Trip يرتبط بـ offerId (كما هو معمول به عندك)
    const trip = await Trip.create(
      { status: 'created', offerId: offer.id },
      { transaction: t }
    );

    await t.commit();
    res.status(201).json({ data: { offer_id: offer.id, trip_id: trip.id } });
  } catch (err) {
    await t.rollback();
    next(err);
  }
}

export default { createOffer, acceptOffer, listRideOffers };
