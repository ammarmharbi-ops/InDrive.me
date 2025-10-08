
# 🚘 inDrive.me — Full Project Documentation (M1 → M5)

**inDrive.me** هو نظام ذكي لمحاكاة تجربة تطبيق inDrive الأصلية،  
يتيح للراكب اقتراح السعر، وللسائقين تقديم عروضهم في الوقت الفعلي،  
ثم يختار الراكب العرض الأنسب لتبدأ الرحلة ببث حيّ لحالتها.

---

## 🧭 الملخّص التنفيذي

المشروع يهدف إلى بناء **نظام عروض/طلبات مرن (Offer-Bid System)**  
يربط الراكب والسائق من خلال واجهة **Realtime** مبنية بتقنيات **Node.js + React + Socket.io + PWA**.  
يمتد العمل عبر مراحل متعددة من **M1 (الأساسيات)** حتى **M5 (الإطلاق الكامل)**.

---

## 🧩 خارطة الطريق (Roadmap)

### 🟩 المرحلة M1 – Backend الأساس ✅ (منجزة بالكامل)

**الهدف:** إنشاء قاعدة النظام (المستخدمين – OTP – الدول – المركبات – الرحلات – العروض)

| الجزء | الاسم | الوظيفة | الحالة |
|-------|--------|----------|----------|
| M1-P1 | Database Models | إنشاء جميع النماذج والجداول الأساسية (Users, Profiles, Vehicles, Countries, Offers, Trips, OTPs, Suspensions, Appeals) | ✅ منجز |
| M1-P2 | OTP Service | توليد OTP عبر WhatsApp / Email والتحقق وإصدار JWT | ✅ منجز |
| M1-P3 | Auth Controller | تنظيم عمليات التسجيل والدخول باستخدام OTP وJWT Tokens | ✅ منجز |
| M1-P4 | Country Management | CRUD لإدارة الدول وإعداداتها (Geofence, OfferWindow) | ✅ منجز |
| M1-P5 | Profiles & Vehicles | إدارة الملفات الشخصية وربط المركبات بالسائقين | ✅ منجز |
| M1-P6 | Ride Requests & Offers | إنشاء طلب رحلة، تقديم العروض، القبول، وإنشاء Trip | ✅ منجز 🎉 |

---

### 🟦 المرحلة M2 – Live Offers + Socket.io ⏳ (جارية)

**الهدف:** ربط الراكب والسائق في الزمن الحقيقي عبر Socket.io  

| الجزء | الاسم | الوظيفة | الحالة |
|--------|--------|----------|----------|
| M2-P1 | Socket.io Setup | تركيب socket.io مع Express وتهيئة الاتصال JWT | ✅ منجز |
| M2-P2 | Driver Connection | تسجيل اتصال السائقين ومواقعهم لحظة بلحظة | ✅ منجز |
| M2-P3 | Rider Requests Broadcast | بث طلبات الرحلات الجديدة للسائقين داخل النطاق | 🔄 قيد التنفيذ |
| M2-P4 | Live Offers Channel | استقبال عروض السائقين مباشرة عند الراكب | ⏳ قريبًا |
| M2-P5 | Offer Acceptance Event | بث إشعار القبول للسائق المعني وإغلاق باقي العروض | ⏳ لاحقًا |
| M2-P6 | Trip Live Lifecycle | تحديثات حالة الرحلة لحظة بلحظة (on_the_way → ongoing → completed) | ⏳ لاحقًا |

> 📍 الحالة الحالية: المشروع منجز حتى **M2-P2** وجاهز الآن لتنفيذ **M2-P3 (Frontend)**.

---

### 🟨 المرحلة M3 – RideCheck & SOS 🔜 (لاحقًا)

**الهدف:** الأمان والمراقبة الذكية للرحلات  
يتضمن التحقق من سلامة الرحلات، تتبعها، وخدمة الطوارئ (SOS) عبر الموقع والاتصال المباشر.

---

### 🟧 المرحلة M4 – PWA + Push Notifications + Analytics 🔜 (لاحقًا)

**الهدف:** تحويل النظام إلى واجهة ويب تفاعلية وتفعيل الإشعارات وتحليل الأداء.

- PWA Setup  
- إشعارات Firebase (FCM)  
- Dashboard للإحصاءات  
- واجهات أنيقة للراكب والسائق  
- تقارير Analytics  
- لوحة إعدادات عامة (Geofence / TTL / SOS contacts)

---

### 🟥 المرحلة M5 – Mobile App + Final Optimization 🔜 (لاحقًا)

**الهدف:** إطلاق التطبيق على الموبايل وتحسين الأداء.  
يشمل التحويل إلى تطبيق فعلي (Capacitor Build)، الإشعارات، التقييمات، والتحسينات النهائية.

---

## 🧱 هيكل المشروع (Monorepo)

inDrive.ME/
├─ src/                      # النواة (Backend Core)
│   ├─ models/
│   ├─ controllers/
│   ├─ routes/
│   └─ utils/
│
├─ frontend/                 # الواجهة الأمامية (React + Vite + Tailwind + Zustand + i18n)
│   ├─ src/
│   ├─ pages/
│   ├─ store/
│   ├─ lib/
│   └─ .env.example
│
├─ docs/                     # وثائق إضافية (architecture, roadmap)
├─ scripts/                  # سكربتات التطوير
└─ README.md                 # هذا الملف الرئيسي

---

## ⚙️ متطلبات التشغيل

Node.js ≥ 18.x  
npm ≥ 9.x  
PostgreSQL ≥ 13 (أو SQLite مؤقتًا للتطوير)  
Redis (اختياري للبث لاحقًا)

---

## 🚀 الإعداد السريع (Quickstart)

### إعداد ملفات البيئة

backend (.env.example):

NODE_ENV=development  
PORT=3000  
DATABASE_URL=postgres://user:pass@localhost:5432/indrive  
JWT_SECRET=changeme  
SOCKET_CORS_ORIGIN=http://localhost:5173  
GEOFENCE_KM_DEFAULT=10  
OFFER_TTL_SECONDS=300  

frontend (.env.example):

VITE_API_BASE=http://localhost:3000/api/v1  
VITE_SOCKET_BASE=http://localhost:3000  

---

### تشغيل المشروع

Backend:

cd src  
npm install  
npm run dev  

Frontend:

cd frontend  
npm install  
npm run dev  

ثم افتح الواجهة على:  
👉 http://localhost:5173

---

## 🧠 منطق العمل (Business Logic)

### 🚗 الراكب (Rider)
- ينشئ طلب الرحلة ويقترح السعر.  
- تُبثّ الرحلة للسائقين القريبين.  
- يتلقى عروضًا حية ويختار العرض الأنسب.  
- تبدأ الرحلة وتُبثّ حالتها مباشرة.

### 🚘 السائق (Driver)
- يدخل “أونلاين” ضمن الدولة والموقع.  
- يتلقى الطلبات فورًا ويقدّم عروضًا.  
- عند قبول عرضه، تُنشأ الرحلة ويتم بث الحالة عبر FSM.

---

## 🔌 Socket & REST Integration

REST API للعمليات الأساسية.  
Socket.io للبث الحي (offers/new, trip/status, etc).  
FSM لتسلسل الحالة:  
on_the_way → ongoing → completed

---

## 🎨 الهوية البصرية

اللون الأساسي: #C1F21D  
الخلفية: #f9fafb  
الخطوط: Inter + Cairo  
النمط: واجهة نظيفة وتفاعلية.

---

## 🌍 اللغات (i18n)

EN + AR  
دعم RTL كامل  
ملفات الترجمة في frontend/src/i18n/{en,ar}.json

---

## 📦 المكتبات الأساسية

React + Vite + TailwindCSS + Zustand + i18next + socket.io-client  
Express + Sequelize + SQLite/PostgreSQL

---

## ✅ الحالة الحالية

M1 — ✅ منجزة بالكامل  
M2 — 🟡 منجزة حتى P2، وجاهزة لـ P3 (Frontend)  
M3–M5 — 🔜 لاحقًا

---

## 📘 ملاحظات ختامية

- .env مستبعد من Git، استخدم .env.example.  
- JWT في LocalStorage للتطوير فقط.  
- GitHub Repo: https://github.com/ammarmharbi-ops/inDrive.ME

---

© 2025 — **inDrive.ME Project**  
Developed & Managed by **CarFlexi LLC**

