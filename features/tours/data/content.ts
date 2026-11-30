import type { Lang } from "@/types/i18n";

export const tourItinerary: Record<Lang, string[]> = {
  en: ["Arrival and welcome briefing", "Explore the old town and local culture", "Scenic day trip with guided stops", "Leisure time and optional experiences", "Discover local food and hidden spots", "Return journey and departure"],
  ur: ["آمد اور استقبالیہ بریفنگ", "قدیم شہر اور مقامی ثقافت کی سیر", "رہنمائی کے ساتھ خوبصورت مقامات کا سفر", "آرام اور اختیاری سرگرمیاں", "مقامی کھانوں اور پوشیدہ مقامات کی دریافت", "واپسی کا سفر اور روانگی"],
  ar: ["الوصول والتعريف بالرحلة", "استكشاف البلدة القديمة والثقافة المحلية", "رحلة يومية إلى مناظر خلابة مع محطات إرشادية", "وقت للراحة وتجارب اختيارية", "اكتشاف الطعام المحلي والأماكن الخفية", "رحلة العودة والمغادرة"]
};

export const tourHighlights: Record<Lang, string[]> = {
  en: ["Handpicked scenic experiences", "Local host and guide support", "Comfortable selected accommodation", "Flexible free time", "Halal-friendly meal planning", "Small-group travel experience"],
  ur: ["منتخب خوبصورت مقامات کے تجربات", "مقامی میزبان اور گائیڈ کی مدد", "آرام دہ منتخب رہائش", "آزاد وقت کی سہولت", "حلال کھانوں کی منصوبہ بندی", "چھوٹے گروپ کے ساتھ سفر"],
  ar: ["تجارب طبيعية مختارة بعناية", "دعم من مضيف ومرشد محلي", "إقامة مختارة ومريحة", "وقت حر مرن", "ترتيبات وجبات حلال", "تجربة سفر ضمن مجموعة صغيرة"]
};

export const tourInclusions: Record<Lang, string[]> = {
  en: ["Accommodation as listed", "Selected breakfasts", "Guided sightseeing", "Local transfers"],
  ur: ["درج شدہ رہائش", "منتخب ناشتے", "رہنمائی کے ساتھ سیر", "مقامی ٹرانسفر"],
  ar: ["الإقامة كما هو موضح", "وجبات الإفطار المحددة", "جولات سياحية مع مرشد", "التنقلات المحلية"]
};

export const tourExclusions: Record<Lang, string[]> = {
  en: ["International airfare unless listed", "Personal expenses", "Optional activities", "Travel insurance unless selected"],
  ur: ["اگر درج نہ ہو تو بین الاقوامی فضائی کرایہ", "ذاتی اخراجات", "اختیاری سرگرمیاں", "ٹریول انشورنس، اگر منتخب نہ کی گئی ہو"],
  ar: ["تذاكر الطيران الدولية ما لم تُذكر", "المصاريف الشخصية", "الأنشطة الاختيارية", "تأمين السفر ما لم يتم اختياره"]
};
