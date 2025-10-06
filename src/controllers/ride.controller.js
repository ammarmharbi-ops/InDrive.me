// src/controllers/ride.controller.js
import { Op } from 'sequelize';
import haversineDistanceKm from '../utils/distance.js';

const DEFAULT_OFFER_WINDOW_MINUTES = 10;
const DEFAULT_GEOFENCE_KM = 10;

function httpError(status, message) {
  const e = new Error(message);
  e.status = status;
  return e;
}

// دالة normalize تقبل snake_case أو camelCase (مع دعم حقول pickup/dropoff الشائعة)
function normalizeRideBody(body = {}) {
  return {
    fromText: body.from_text ?? body.fromText ?? body.pickup_address ?? body.pickupText,
    toText: body.to_text ?? body.toText ?? body.dropoff_address ?? body.dropoffText,
    fromLat: body.from_lat ?? body.fromLat ?? body.pickup_lat ?? body.pickupLat,
    fromLng: body.from_lng ?? body.fromLng ?? body.pickup_lng ?? body.pickupLng,
    toLat: body.to_lat ?? body.toLat ?? body.dropoff_lat ?? body.dropoffLat,
    toLng: body.to_lng ?? body.toLng ?? body.dropoff_lng ?? body.dropoffLng,
    estimatedMinutes: body.estimated_minutes ?? body.estimatedMinutes ?? body.eta_minutes,
    proposedPrice: body.proposed_price ?? body.proposedPrice ?? body.amount ?? body.price,
    countryId: body.country_id ?? body.countryId,
  };
}

async function createRideRequest(req, res, next) {
  try {
    if (req.user?.role !== 'rider')
      throw httpError(403, 'Only riders can create ride requests');

    // نطبّع البيانات
    const {
      fromText, toText,
      fromLat, fromLng,
      toLat, toLng,
      estimatedMinutes,
      proposedPrice,
      countryId
    } = normalizeRideBody(req.body);

    const hasMissing = [
      fromText, toText,
      fromLat, fromLng,
      toLat, toLng,
      estimatedMinutes,
      proposedPrice,
      countryId
    ].some(v => v === undefined || v === null);

    if (hasMissing) throw httpError(400, 'Missing required fields');

    // جلب الموديلات من app context
    const models = req.app.get('models');
    if (!models) throw httpError(500, 'Models container not available');
    const { RideRequest, Country } = models;

    // ✅ حساب نافذة العروض:
    // - نقرأ من .env إن وُجدت وكانت > 0
    // - ثم نفضّل قيمة الدولة إن وُجدت وكانت > 0
    const envOffer = Number(process.env.DEFAULT_OFFER_WINDOW_MINUTES);
    let offerWindowMinutes =
      Number.isFinite(envOffer) && envOffer > 0 ? envOffer : DEFAULT_OFFER_WINDOW_MINUTES;

    const countryPk = String(countryId);
    try {
      if (Country) {
        const country = await Country.findByPk(countryPk);
        const cVal = Number(country?.offerWindowMinutes ?? country?.offer_window_minutes);
        if (Number.isFinite(cVal) && cVal > 0) {
          offerWindowMinutes = cVal;
        }
      }
    } catch {
      // تجاهل أي خطأ في قراءة إعدادات الدولة ونستخدم القيمة الافتراضية
    }

    const expiresAt = new Date(Date.now() + offerWindowMinutes * 60 * 1000);

    const ride = await RideRequest.create({
      fromText, toText,
      fromLat, fromLng,
      toLat, toLng,
      estimatedMinutes,
      proposedPrice,
      status: 'open',
      expiresAt,
      riderId: req.user.id,
      countryId: countryPk, // 👈 نتعامل معها كسلسلة (UUID أو رقم)
    });

    res.status(201).json(ride);
  } catch (err) {
    next(err);
  }
}

async function getOpenRideRequests(req, res, next) {
  try {
    if (req.user?.role !== 'driver')
      throw httpError(403, 'Only drivers can view open ride requests');

    const latitude = parseFloat(req.query.lat);
    const longitude = parseFloat(req.query.lng);
    if (Number.isNaN(latitude) || Number.isNaN(longitude)) {
      throw httpError(400, 'lat and lng query parameters are required');
    }

    const { RideRequest } = req.app.get('models');

    const rows = await RideRequest.findAll({
      where: {
        status: 'open',
        expiresAt: { [Op.gt]: new Date() }
      },
      order: [['expiresAt', 'ASC']]
    });

    // ✅ Geofence من .env إن وُجدت (>0)، وإلا القيمة الافتراضية
    const envGeo = Number(process.env.DEFAULT_GEOFENCE_KM);
    const GEOFENCE_KM =
      Number.isFinite(envGeo) && envGeo > 0 ? envGeo : DEFAULT_GEOFENCE_KM;

    const filtered = rows.filter(r => {
      const d = haversineDistanceKm(
        latitude, longitude,
        parseFloat(r.fromLat), parseFloat(r.fromLng)
      );
      return d <= GEOFENCE_KM;
    });

    res.json(filtered);
  } catch (err) {
    next(err);
  }
}

// ✅ التصدير المزدوج: Named + Default
export { createRideRequest, getOpenRideRequests };
export default { createRideRequest, getOpenRideRequests };
