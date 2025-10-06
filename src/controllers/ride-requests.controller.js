// controllers/ride-requests.controller.js
import 'dotenv/config';

function pickNum(obj, keys) {
  for (const k of keys) {
    const v = obj?.[k];
    const n = Number(v);
    if (Number.isFinite(n)) return n;
  }
  return undefined;
}
function pickStr(obj, keys) {
  for (const k of keys) {
    const v = obj?.[k];
    if (typeof v === 'string' && v.length) return v;
  }
  return undefined;
}

export async function createRideRequest(req, res, next) {
  try {
    const models = req.app.get('models') || globalThis.__models;
    if (!models) return res.status(500).json({ message: 'Models not loaded' });

    // التقط الموديل بصيغ أسماء محتملة
    const RideRequest =
      models.RideRequest || models.RideRequests || models.Ride || models.Rides || models.Ride_Request || models.ride_requests;
    if (!RideRequest) {
      console.error('[Ride] Model not found. Available:', Object.keys(models));
      return res.status(500).json({ message: 'Ride model not found' });
    }

    const body = req.body || {};
    const user = req.user || {};

    // اجمع كل الأسماء المحتملة
    const pickup_lat = pickNum(body, ['pickup_lat','pickupLat','pickupLatitude','from_lat','fromLat']);
    const pickup_lng = pickNum(body, ['pickup_lng','pickupLng','pickupLongitude','from_lng','fromLng']);
    const dropoff_lat = pickNum(body, ['dropoff_lat','dropoffLat','dropoffLatitude','to_lat','toLat']);
    const dropoff_lng = pickNum(body, ['dropoff_lng','dropoffLng','dropoffLongitude','to_lng','toLng']);

    // دعم الشكل المتداخل { pickup:{lat,lng}, dropoff:{lat,lng} }
    const nested_pick_lat = pickNum(body?.pickup,  ['lat','latitude']);
    const nested_pick_lng = pickNum(body?.pickup,  ['lng','longitude']);
    const nested_drop_lat = pickNum(body?.dropoff, ['lat','latitude']);
    const nested_drop_lng = pickNum(body?.dropoff, ['lng','longitude']);

    const country_id = pickNum(body, ['country_id','countryId','country']);
    const notes      = pickStr(body, ['notes','note','comment']) || null;
    const expires_at = pickStr(body, ['expires_at','expiresAt']) || null;

    const final = {
      pickup_lat:  pickup_lat  ?? nested_pick_lat,
      pickup_lng:  pickup_lng  ?? nested_pick_lng,
      dropoff_lat: dropoff_lat ?? nested_drop_lat,
      dropoff_lng: dropoff_lng ?? nested_drop_lng,
      country_id,
      notes,
      expires_at,
    };

    const missing = [];
    if (!Number.isFinite(final.pickup_lat))  missing.push('pickup_lat');
    if (!Number.isFinite(final.pickup_lng))  missing.push('pickup_lng');
    if (!Number.isFinite(final.dropoff_lat)) missing.push('dropoff_lat');
    if (!Number.isFinite(final.dropoff_lng)) missing.push('dropoff_lng');
    if (!Number.isFinite(final.country_id))  missing.push('country_id');

    if (missing.length) {
      return res.status(400).json({
        message: 'Missing required fields',
        details: {
          required: ['pickup_lat','pickup_lng','dropoff_lat','dropoff_lng','country_id'],
          received: body,
          missing,
        },
      });
    }

    // نجهّز السجل بحسب السكيما عندك: اختلاف أسماء الأعمدة يُحلّه Sequelize عبر تعريف الموديل
    // نفترض أن الـ middleware auth وضع لنا req.user.id كبروفايل الراكب
    const record = {
      rider_id: user?.id,        // تأكد أن middleware auth يملأ Profile.id
      pickup_lat:  final.pickup_lat,
      pickup_lng:  final.pickup_lng,
      dropoff_lat: final.dropoff_lat,
      dropoff_lng: final.dropoff_lng,
      country_id:  final.country_id,
      notes:       final.notes,
      expires_at:  final.expires_at,
      status:      'open',
    };

    const ride = await RideRequest.create(record);
    // في M2، الـ hooks تبث ride:new تلقائيًا (attachRideHooks)
    return res.status(201).json({ id: ride.id, ...('toJSON' in ride ? ride.toJSON() : {}) });
  } catch (err) {
    return next(err);
  }
}
