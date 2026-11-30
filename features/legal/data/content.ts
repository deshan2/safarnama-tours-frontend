import type { Lang } from "@/types/i18n";

export const legalSections: Record<Lang, Record<"terms"|"privacy"|"refund", string[]>> = {
  en: { terms:["Bookings and quotations","Traveller responsibilities","Changes to itineraries","Supplier services","Limitation of liability"], privacy:["Information we collect","How information is used","Document security","Sharing with service providers","Your choices"], refund:["Before confirming","Cancellation requests","Supplier charges","Refund processing","Travel disruption"] },
  ur: { terms:["بکنگ اور قیمت کی پیشکش","مسافر کی ذمہ داریاں","سفری پروگرام میں تبدیلیاں","سروس فراہم کنندگان","ذمہ داری کی حدود"], privacy:["جمع کی جانے والی معلومات","معلومات کا استعمال","دستاویزات کا تحفظ","سروس فراہم کنندگان کے ساتھ اشتراک","آپ کے اختیارات"], refund:["تصدیق سے پہلے","منسوخی کی درخواستیں","فراہم کنندگان کے چارجز","رقم کی واپسی کا عمل","سفر میں رکاوٹ"] },
  ar: { terms:["الحجوزات وعروض الأسعار","مسؤوليات المسافر","تغييرات برنامج الرحلة","خدمات الموردين","حدود المسؤولية"], privacy:["المعلومات التي نجمعها","كيفية استخدام المعلومات","أمان الوثائق","المشاركة مع مزودي الخدمة","خياراتك"], refund:["قبل التأكيد","طلبات الإلغاء","رسوم الموردين","معالجة استرداد الأموال","اضطرابات السفر"] }
};
