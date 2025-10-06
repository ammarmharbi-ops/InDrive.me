==============================
InDrive.me — M2 Real-time Tests
==============================

هذه الحزمة تساعدك تختبر Socket.io (M2) بسرعة باستخدام سكربتات Node (socket.io-client) بدل الاعتماد على أدوات WebSocket العامة.

التحضير
-------
1) تأكد أن المشروع يعمل وأنك حدّثت ملف .env كما أرسلنا لك (خاصًا SOCKET_ORIGINS / SOCKET_URL / JWT_SECRET).
2) ثبّت الحزم (مرة واحدة):
   npm i socket.io-client dotenv

3) جهّز رموز JWT (سائق وراكب):
   - إمّا تستخرجها من auth/login في الـ API
   - أو أنشئها يدويًا (بدل IDs الفعلية):
     node -e "console.log(require('jsonwebtoken').sign({id: '<DRIVER_ID>', role: 'driver'}, 'super_secret_key', {expiresIn:'7d'}))"
     node -e "console.log(require('jsonwebtoken').sign({id: '<RIDER_ID>', role: 'rider'}, 'super_secret_key', {expiresIn:'7d'}))"

4) أضف للبيئة (ملف .env في جذر المشروع أو متغيرات النظام) — أمثلة:
   # Socket server
   SOCKET_URL=http://localhost:3000

   # Tokens
   DRIVER_JWT=eyJhbGciOi... (سائق)
   RIDER_JWT=eyJhbGciOi...  (راكب)

   # مواقع الاختبار + الدولة
   COUNTRY_ID=1
   DRIVER_LAT=25.285
   DRIVER_LNG=51.531

   # إعدادات إضافية اختيارية
   # لو حاب السائق يرسل عرض تلقائي عند استقبال ride:new
   AUTO_OFFER_AMOUNT=25

التشغيل (نوافذ طرفية متعددة)
-----------------------------
Terminal #1 — شغّل السيرفر:
  npm start

Terminal #2 — شغّل محاكي السائق:
  node tests/driver-sim.js

Terminal #3 — شغّل محاكي الراكب:
  node tests/rider-sim.js

سيناريو الاختبار (تسلسل مقترح)
-------------------------------
1) افتح Terminal #3 (الراكب) — المفروض يشبك ويسمع للأحداث:
   - offer:new
   - trip:status:broadcast

2) افتح Terminal #2 (السائق) — سيتم إرسال driver:online تلقائيًا بالإحداثيات المحددة.
   - ستشاهد driver:presence في السيرفر و/أو سجلات السائق

3) من Insomnia (أو curl) أنشئ طلب رحلة جديد (RideRequest) بواسطة JWT الراكب، مثال JSON تقريبي:
   POST /ride-requests
   {
     "pickup_lat": 25.286,
     "pickup_lng": 51.532,
     "dropoff_lat": 25.294,
     "dropoff_lng": 51.540,
     "country_id": 1,
     "notes": "Airport T1"
   }
   - إذا كان السائق ضمن نطاق geofence (افتراضي 10 كم)، سيستقبل event: ride:new
   - إذا كان لديك AUTO_OFFER_AMOUNT في بيئة السائق، سيقوم السائق بإرسال offer:create تلقائيًا

4) قبول العرض:
   - إما عبر Insomnia (الـ REST endpoint الموجود لديك من M1) مثل:
     POST /offers/{offer_id}/accept
   - أو استعمل السكربت الجاهز (اضبط OFFER_ID):
     OFFER_ID=123 node tests/accept-offer.js
   * يمكنك تخصيص المسار عبر ACCEPT_PATH_TEMPLATE (انظر ملف accept-offer.js)

5) بعد القبول يجب أن ترى:
   - عند السائق: offer:accepted
   - عند بقية السائقين: offer:closed
   - عند الراكب: يبدأ باستقبال trip:status:broadcast عند تغيير الحالة

6) تحديث حالة الرحلة من السائق (Terminal #2) — أرسل من المحاكي أو يدويًا عبر event:
   - on_the_way → ongoing → completed
   - سيصلك عند الراكب trip:status:broadcast

ملاحظات
--------
- إذا تغيّر لديك مسار REST (prefix مثل /api)، حدّث ACCEPT_PATH_TEMPLATE في accept-offer.js
- إذا كانت الإحداثيات بعيدة، عدّل DRIVER_LAT/DRIVER_LNG أو pickup_lat/pickup_lng في الطلب لكي تكون المسافة ≤ geofence
- يمكن تشغيل عدة سائقين بفتح طرفيات إضافية وتغيير DRIVER_JWT
