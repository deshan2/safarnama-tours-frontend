import type { Lang } from "@/types/i18n";

export const faqItems: Record<Lang, [string, string][]> = {
  en: [
    ["How do I reserve a tour?", "Choose a package, select a departure and traveller count, then follow the five-step booking flow. Our team can also help by phone or WhatsApp."],
    ["Can I request a custom itinerary?", "Yes. Use the trip planner to share your preferred destinations, dates, budget and interests. The team can prepare a tailored proposal."],
    ["What payment methods are available?", "The sample booking interface supports card, JazzCash, Easypaisa, bank transfer and pay-at-office choices. Live payment processing is not connected in this frontend demo."],
    ["Do you help with visas?", "Visa assistance can be requested for supported destinations. Visa rules and fees change, so always verify current requirements with the relevant embassy."],
    ["Can I pay in instalments?", "Some departures may support advance payments or instalments. The final schedule is confirmed with your booking quotation."],
    ["What is the cancellation policy?", "Cancellation terms depend on the package, supplier and time before departure. Review the package policy before confirming."],
  ],
  ur: [
    ["میں ٹور کیسے بک کر سکتا ہوں؟", "پیکج منتخب کریں، روانگی کی تاریخ اور مسافروں کی تعداد درج کریں، پھر پانچ مراحل مکمل کریں۔ ہماری ٹیم فون یا واٹس ایپ پر بھی مدد کر سکتی ہے۔"],
    ["کیا میں اپنی مرضی کا سفری پروگرام مانگ سکتا ہوں؟", "جی ہاں۔ ٹرپ پلانر میں اپنی منزلیں، تاریخیں، بجٹ اور دلچسپیاں بتائیں۔ ہماری ٹیم آپ کے لیے حسبِ ضرورت تجویز تیار کر سکتی ہے۔"],
    ["ادائیگی کے کون سے طریقے دستیاب ہیں؟", "نمونہ بکنگ میں کارڈ، جاز کیش، ایزی پیسہ، بینک ٹرانسفر اور دفتر میں ادائیگی کے انتخاب موجود ہیں۔ اس ڈیمو میں حقیقی ادائیگی منسلک نہیں ہے۔"],
    ["کیا آپ ویزا میں مدد کرتے ہیں؟", "منتخب منزلوں کے لیے ویزا معاونت کی درخواست دی جا سکتی ہے۔ قوانین اور فیس بدل سکتی ہیں، اس لیے متعلقہ سفارت خانے سے تازہ معلومات کی تصدیق کریں۔"],
    ["کیا قسطوں میں ادائیگی ممکن ہے؟", "کچھ روانگیوں کے لیے پیشگی ادائیگی یا اقساط دستیاب ہو سکتی ہیں۔ حتمی شیڈول بکنگ کی پیشکش کے ساتھ طے کیا جاتا ہے۔"],
    ["منسوخی کی پالیسی کیا ہے؟", "منسوخی کی شرائط پیکج، سروس فراہم کنندہ اور روانگی سے پہلے باقی وقت کے مطابق مختلف ہوتی ہیں۔ تصدیق سے پہلے پیکج کی پالیسی پڑھیں۔"],
  ],
  ar: [
    ["كيف أحجز رحلة؟", "اختر الباقة وحدد موعد المغادرة وعدد المسافرين، ثم أكمل خطوات الحجز الخمس. ويمكن لفريقنا مساعدتك عبر الهاتف أو واتساب."],
    ["هل يمكنني طلب برنامج رحلة مخصص؟", "نعم. شارك الوجهات والتواريخ والميزانية والاهتمامات عبر مخطط الرحلة، وسيعد الفريق مقترحاً يناسبك."],
    ["ما طرق الدفع المتاحة؟", "تتضمن واجهة الحجز التجريبية البطاقة وجاز كاش وإيزي بايسا والتحويل البنكي والدفع في المكتب. معالجة الدفع الحقيقية غير متصلة في هذا العرض."],
    ["هل تقدمون المساعدة في التأشيرات؟", "يمكن طلب المساعدة للوجهات المدعومة. تتغير قواعد التأشيرات والرسوم، لذا تحقق دائماً من المتطلبات الحالية لدى السفارة المعنية."],
    ["هل يمكنني الدفع بالتقسيط؟", "قد تدعم بعض المغادرات الدفعة المقدمة أو الأقساط. يتم تأكيد الجدول النهائي ضمن عرض الحجز."],
    ["ما سياسة الإلغاء؟", "تعتمد شروط الإلغاء على الباقة ومزود الخدمة والوقت المتبقي قبل المغادرة. راجع سياسة الباقة قبل التأكيد."],
  ]
};
