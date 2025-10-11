import i18n from "i18next";
import { initReactI18next } from "react-i18next";

const resources = {
  en: {
    translation: {
      nav: {
        createRide: "Create Ride",
        offers: "Offers",
        trip: "Trip Live",
        driverOnline: "Driver Online",
        makeOffer: "Make Offer",
        driverTrip: "Driver Trip",
        register: "Driver Registration",
        language: "Language"
      },
      common: {
        uploadPrompt: "Drop files or click to upload",
        browse: "Browse",
        next: "Next",
        back: "Back",
        submit: "Submit",
        cancel: "Cancel",
        save: "Save",
        status: "Status",
        online: "Online",
        offline: "Offline",
        activeTrip: "Active Trip",
        waitingForOffers: "Waiting for offers",
        offerAccepted: "Offer accepted",
        endTrip: "End trip",
        arrived: "Arrived",
        start: "Start"
      },
      rider: {
        createTitle: "Request a new ride",
        pickupPlaceholder: "Pickup location",
        dropoffPlaceholder: "Drop-off location",
        notePlaceholder: "Notes to driver",
        pricePlaceholder: "Your price offer",
        requestRide: "Request Ride",
        offersTitle: "Offers board",
        noOffers: "No offers yet. Drivers will appear here in real-time.",
        accept: "Accept",
        decline: "Decline",
        tripLiveTitle: "Trip live status",
        waitingDriver: "Waiting for driver to arrive",
        enRoute: "En route to destination",
        completed: "Trip completed"
      },
      driver: {
        goOnlineTitle: "Go online and start receiving rides",
        toggleOnline: "Toggle availability",
        makeOfferTitle: "Send your offer",
        amountPlaceholder: "Offer amount",
        notePlaceholder: "Message to rider",
        sendOffer: "Send Offer",
        tripLiveTitle: "Current trip status",
        navigatePickup: "Navigate to pickup",
        confirmPickup: "Confirm pickup",
        dropoff: "Drop-off passenger",
        arrived: "Arrived",
        registration: {
          basicTitle: "Basic information",
          idTitle: "Identity verification",
          carTitle: "Vehicle registration",
          reviewTitle: "Review & submit",
          name: "Full name",
          phone: "Phone number",
          city: "City",
          nextStep: "Next step",
          previousStep: "Previous",
          submit: "Submit application",
          uploadId: "Upload your ID card",
          uploadLicense: "Upload your driving license",
          uploadCar: "Upload vehicle documents",
          confirmation: "Your documents are ready to be reviewed. Submit to finish."
        }
      }
    }
  },
  ar: {
    translation: {
      nav: {
        createRide: "طلب رحلة",
        offers: "عروض",
        trip: "الرحلة مباشرة",
        driverOnline: "تشغيل السائق",
        makeOffer: "تقديم عرض",
        driverTrip: "رحلة السائق",
        register: "تسجيل السائق",
        language: "اللغة"
      },
      common: {
        uploadPrompt: "اسحب الملفات أو اضغط للتحميل",
        browse: "استعراض",
        next: "التالي",
        back: "السابق",
        submit: "إرسال",
        cancel: "إلغاء",
        save: "حفظ",
        status: "الحالة",
        online: "متصل",
        offline: "غير متصل",
        activeTrip: "رحلة نشطة",
        waitingForOffers: "في انتظار العروض",
        offerAccepted: "تم قبول العرض",
        endTrip: "إنهاء الرحلة",
        arrived: "تم الوصول",
        start: "ابدأ"
      },
      rider: {
        createTitle: "اطلب رحلة جديدة",
        pickupPlaceholder: "مكان الانطلاق",
        dropoffPlaceholder: "مكان الوصول",
        notePlaceholder: "ملاحظات للسائق",
        pricePlaceholder: "السعر المقترح",
        requestRide: "اطلب الرحلة",
        offersTitle: "لوحة العروض",
        noOffers: "لا توجد عروض بعد. ستظهر العروض فور وصولها.",
        accept: "قبول",
        decline: "رفض",
        tripLiveTitle: "تتبع الرحلة",
        waitingDriver: "في انتظار وصول السائق",
        enRoute: "في الطريق إلى الوجهة",
        completed: "انتهت الرحلة"
      },
      driver: {
        goOnlineTitle: "فعّل وضع السائق لتلقي الرحلات",
        toggleOnline: "تغيير الحالة",
        makeOfferTitle: "أرسل عرضك",
        amountPlaceholder: "قيمة العرض",
        notePlaceholder: "رسالة للراكب",
        sendOffer: "إرسال العرض",
        tripLiveTitle: "حالة الرحلة الحالية",
        navigatePickup: "التوجه لموقع الراكب",
        confirmPickup: "تأكيد الصعود",
        dropoff: "إيصال الراكب",
        arrived: "تم الوصول",
        registration: {
          basicTitle: "المعلومات الأساسية",
          idTitle: "التحقق من الهوية",
          carTitle: "تسجيل المركبة",
          reviewTitle: "مراجعة وإرسال",
          name: "الاسم الكامل",
          phone: "رقم الهاتف",
          city: "المدينة",
          nextStep: "التالي",
          previousStep: "السابق",
          submit: "تقديم الطلب",
          uploadId: "حمّل بطاقة الهوية",
          uploadLicense: "حمّل رخصة القيادة",
          uploadCar: "حمّل مستندات المركبة",
          confirmation: "تم تجهيز مستنداتك للمراجعة. أرسل الطلب للإكمال."
        }
      }
    }
  }
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: "en",
    fallbackLng: "en",
    interpolation: {
      escapeValue: false
    }
  })
  .catch((error) => {
    console.error("Failed to init i18n", error);
  });

export default i18n;
