"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useLanguage } from "@/context/language-context";
import { useCurrency } from "@/hooks/use-currency";

const imageUrl = (id: string, width = 900) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=85`;

const translations = {
  en: {
    featuredEyebrow: "EXPLORE PAKISTAN",
    featuredTitle: "Featured Destinations",
    featuredDescription: "Discover remarkable places and plan your next unforgettable journey.",
    from: "From",
    discover: "Discover destination",
    packagesEyebrow: "FIND YOUR JOURNEY",
    packagesTitle: "Popular Tour Packages",
    packagesDescription: "Carefully planned journeys to help you experience more of Pakistan.",
    tabs: ["International", "Domestic", "Honeymoon", "Family", "Group"],
    duration: "Duration",
    price: "Indicative price",
    rating: "Sample rating",
    preview: "Illustrative preview",
    empty: "No packages are currently listed in this category.",
    explorePackage: "Explore package",
    allPackages: "Explore all tour packages",
    whyEyebrow: "WHY SAFARNAMA",
    whyTitle: "Travel with confidence",
    whyDescription: "Thoughtful travel planning, dependable support and memorable experiences from the first enquiry to your return.",
    benefits: [
      ["Licensed tour operator", "Travel with a properly registered and responsible tour operator."],
      ["Transparent pricing", "Clear quotations and a better understanding of what is included."],
      ["Visa assistance", "Guidance to help you understand visa requirements and documentation."],
      ["24/7 support", "Travel support when you need assistance during your journey."],
      ["Expert guides", "Explore destinations with knowledgeable local guides."],
      ["Easy instalments", "Flexible payment arrangements where available and agreed."],
    ],
    howEyebrow: "YOUR JOURNEY",
    howTitle: "How It Works",
    howDescription: "Four simple steps from your first idea to the journey itself.",
    steps: [
      ["Choose", "Explore destinations and find the journey that inspires you."],
      ["Customise", "Tell us your preferences and customise your travel plan."],
      ["Pay securely", "Review your quotation and complete your payment securely."],
      ["Travel with confidence", "Get ready to explore with support from our team."],
    ],
    seasonalEyebrow: "SEASONAL OFFERS",
    seasonalTitle: "A new season, a new adventure",
    seasonalDescription: "Explore seasonal travel inspiration and discover journeys suited to the time of year.",
    offers: [
      ["Eid Getaways", "Make the holiday memorable with a special journey.", "eid"],
      ["Summer Escapes", "Discover refreshing landscapes and mountain retreats.", "summer"],
      ["Winter Adventures", "Experience beautiful winter destinations in Pakistan.", "winter"],
    ],
    offerEnds: "Winter season countdown",
    days: "Days",
    hours: "Hours",
    minutes: "Minutes",
    seconds: "Seconds",
    viewOffer: "Explore offer",
    guidesEyebrow: "THE PEOPLE BEHIND YOUR JOURNEY",
    guidesTitle: "Meet Our Guides",
    guidesDescription: "Meet the local people who help make every journey special.",
    languages: "Languages",
    guideRating: "Sample rating",
    guideSpecialty: "Speciality",
    previous: "Previous guides",
    next: "Next guides",
    discoverGuides: "Discover our guides",
    storiesEyebrow: "MEMORIES FROM THE ROAD",
    storiesTitle: "Traveller Stories",
    storiesDescription: "A preview of the experiences and memories travellers can share.",
    tripTaken: "Trip",
    averageScore: "Sample average score",
    storyDisclaimer: "Illustrative preview only. Replace sample testimonials and ratings with verified guest reviews before publication.",
    previousStory: "Previous story",
    nextStory: "Next story",
    metricsEyebrow: "SAFARNAMA AT A GLANCE",
    metricsTitle: "Journeys made memorable",
    metricsDisclaimer: "Illustrative figures — replace with verified company statistics.",
    metrics: ["Happy travellers", "Destinations", "Tours completed", "Years of experience"],
    currency: "PKR",
  },

  ur: {
    featuredEyebrow: "پاکستان دریافت کریں",
    featuredTitle: "نمایاں مقامات",
    featuredDescription: "خوبصورت مقامات دریافت کریں اور اپنے اگلے یادگار سفر کی منصوبہ بندی کریں۔",
    from: "شروع",
    discover: "مقام دریافت کریں",
    packagesEyebrow: "اپنا سفر منتخب کریں",
    packagesTitle: "مقبول ٹور پیکجز",
    packagesDescription: "پاکستان کے مزید خوبصورت مقامات دیکھنے کے لیے احتیاط سے ترتیب دیے گئے سفر۔",
    tabs: ["بین الاقوامی", "ملکی", "ہنی مون", "خاندانی", "گروپ"],
    duration: "دورانیہ",
    price: "تخمینی قیمت",
    rating: "نمونہ ریٹنگ",
    preview: "مثالی پیش نظارہ",
    empty: "اس زمرے میں فی الحال کوئی پیکج درج نہیں ہے۔",
    explorePackage: "پیکج دیکھیں",
    allPackages: "تمام ٹور پیکجز دیکھیں",
    whyEyebrow: "سفرنامہ کیوں؟",
    whyTitle: "اعتماد کے ساتھ سفر کریں",
    whyDescription: "پہلی انکوائری سے واپسی تک سوچ سمجھ کر سفری منصوبہ بندی، قابل اعتماد مدد اور یادگار تجربات۔",
    benefits: [
      ["لائسنس یافتہ ٹور آپریٹر", "درست طور پر رجسٹرڈ اور ذمہ دار ٹور آپریٹر کے ساتھ سفر کریں۔"],
      ["شفاف قیمتیں", "واضح کوٹیشن اور شامل سہولیات کی بہتر تفصیل۔"],
      ["ویزا معاونت", "ویزا کی شرائط اور دستاویزات سمجھنے میں رہنمائی۔"],
      ["24/7 مدد", "سفر کے دوران ضرورت پڑنے پر معاونت حاصل کریں۔"],
      ["ماہر گائیڈز", "مقامی ماہر گائیڈز کے ساتھ مقامات دریافت کریں۔"],
      ["آسان اقساط", "دستیابی اور باہمی اتفاق کے مطابق لچکدار ادائیگی۔"],
    ],
    howEyebrow: "آپ کا سفر",
    howTitle: "یہ کیسے کام کرتا ہے؟",
    howDescription: "پہلے خیال سے حقیقی سفر تک چار آسان مراحل۔",
    steps: [
      ["منتخب کریں", "مقامات دیکھیں اور اپنی پسند کا سفر تلاش کریں۔"],
      ["اپنی مرضی کے مطابق بنائیں", "اپنی ترجیحات بتائیں اور سفری منصوبہ تیار کریں۔"],
      ["محفوظ ادائیگی کریں", "کوٹیشن کا جائزہ لیں اور محفوظ طریقے سے ادائیگی مکمل کریں۔"],
      ["اعتماد کے ساتھ سفر کریں", "ہماری ٹیم کی معاونت کے ساتھ سفر کے لیے تیار ہوں۔"],
    ],
    seasonalEyebrow: "موسمی آفرز",
    seasonalTitle: "نیا موسم، نئی مہم",
    seasonalDescription: "موسم کے مطابق سفری تجاویز اور خوبصورت مقامات دریافت کریں۔",
    offers: [
      ["عید کی چھٹیاں", "تعطیلات کو ایک خاص سفر کے ساتھ یادگار بنائیں۔", "eid"],
      ["گرمیوں کے سفر", "پہاڑوں اور خوشگوار مناظر سے لطف اندوز ہوں۔", "summer"],
      ["سردیوں کی مہمات", "پاکستان کے خوبصورت سردیوں کے مقامات دیکھیں۔", "winter"],
    ],
    offerEnds: "سردیوں کے سیزن کی الٹی گنتی",
    days: "دن",
    hours: "گھنٹے",
    minutes: "منٹ",
    seconds: "سیکنڈ",
    viewOffer: "آفر دیکھیں",
    guidesEyebrow: "آپ کے سفر کے ساتھی",
    guidesTitle: "ہمارے گائیڈز سے ملیں",
    guidesDescription: "مقامی لوگ جو آپ کے سفر کو خاص بناتے ہیں۔",
    languages: "زبانیں",
    guideRating: "نمونہ ریٹنگ",
    guideSpecialty: "مہارت",
    previous: "پچھلے گائیڈز",
    next: "اگلے گائیڈز",
    discoverGuides: "ہمارے گائیڈز دیکھیں",
    storiesEyebrow: "سفر کی یادیں",
    storiesTitle: "مسافروں کی کہانیاں",
    storiesDescription: "ان تجربات اور یادوں کا پیش نظارہ جو مسافر شیئر کر سکتے ہیں۔",
    tripTaken: "سفر",
    averageScore: "نمونہ اوسط اسکور",
    storyDisclaimer: "صرف مثالی پیش نظارہ۔ شائع کرنے سے پہلے نمونہ کہانیوں اور ریٹنگز کو تصدیق شدہ مہمانوں کے جائزوں سے تبدیل کریں۔",
    previousStory: "پچھلی کہانی",
    nextStory: "اگلی کہانی",
    metricsEyebrow: "سفرنامہ ایک نظر میں",
    metricsTitle: "یادگار سفر",
    metricsDisclaimer: "مثالی اعداد و شمار — کمپنی کے تصدیق شدہ اعداد و شمار سے تبدیل کریں۔",
    metrics: ["خوش مسافر", "مقامات", "مکمل ٹورز", "تجربے کے سال"],
    currency: "PKR",
  },

  ar: {
    featuredEyebrow: "اكتشف باكستان",
    featuredTitle: "وجهات مميزة",
    featuredDescription: "اكتشف أماكن رائعة وخطط لرحلتك القادمة التي لا تُنسى.",
    from: "ابتداءً من",
    discover: "اكتشف الوجهة",
    packagesEyebrow: "اختر رحلتك",
    packagesTitle: "باقات الرحلات الشائعة",
    packagesDescription: "رحلات مخططة بعناية لتستمتع بالمزيد من باكستان.",
    tabs: ["دولية", "محلية", "شهر العسل", "عائلية", "جماعية"],
    duration: "المدة",
    price: "السعر التقديري",
    rating: "تقييم تجريبي",
    preview: "معاينة توضيحية",
    empty: "لا توجد باقات مدرجة حالياً ضمن هذه الفئة.",
    explorePackage: "استكشف الباقة",
    allPackages: "استكشف جميع باقات الرحلات",
    whyEyebrow: "لماذا سفرناما؟",
    whyTitle: "سافر بثقة",
    whyDescription: "تخطيط مدروس ودعم موثوق وتجارب لا تُنسى من أول استفسار حتى عودتك.",
    benefits: [
      ["منظم رحلات مرخص", "سافر مع منظم رحلات مسجل ومسؤول."],
      ["أسعار شفافة", "عروض أسعار واضحة وتفاصيل أفضل لما تتضمنه الرحلة."],
      ["مساعدة التأشيرات", "إرشادات لفهم متطلبات التأشيرة والوثائق."],
      ["دعم على مدار الساعة", "احصل على المساعدة عند الحاجة أثناء رحلتك."],
      ["مرشدون خبراء", "اكتشف الوجهات برفقة مرشدين محليين ذوي معرفة."],
      ["أقساط ميسرة", "خيارات دفع مرنة عند توفرها والاتفاق عليها."],
    ],
    howEyebrow: "رحلتك",
    howTitle: "كيف تعمل الخدمة؟",
    howDescription: "أربع خطوات بسيطة من الفكرة الأولى إلى الرحلة.",
    steps: [
      ["اختر", "استكشف الوجهات واعثر على الرحلة التي تلهمك."],
      ["خصص", "أخبرنا بتفضيلاتك وخصص خطة السفر الخاصة بك."],
      ["ادفع بأمان", "راجع عرض السعر وأكمل عملية الدفع بأمان."],
      ["سافر بثقة", "استعد للاستكشاف بدعم من فريقنا."],
    ],
    seasonalEyebrow: "عروض موسمية",
    seasonalTitle: "موسم جديد ومغامرة جديدة",
    seasonalDescription: "اكتشف أفكار السفر الموسمية والرحلات المناسبة لكل وقت من السنة.",
    offers: [
      ["عطلات العيد", "اجعل العطلة ذكرى مميزة برحلة رائعة.", "eid"],
      ["رحلات الصيف", "اكتشف المناظر المنعشة والملاذات الجبلية.", "summer"],
      ["مغامرات الشتاء", "استمتع بوجهات الشتاء الجميلة في باكستان.", "winter"],
    ],
    offerEnds: "العد التنازلي لموسم الشتاء",
    days: "أيام",
    hours: "ساعات",
    minutes: "دقائق",
    seconds: "ثوانٍ",
    viewOffer: "اكتشف العرض",
    guidesEyebrow: "الأشخاص وراء رحلتك",
    guidesTitle: "تعرف على مرشدينا",
    guidesDescription: "تعرف على السكان المحليين الذين يجعلون كل رحلة مميزة.",
    languages: "اللغات",
    guideRating: "تقييم تجريبي",
    guideSpecialty: "التخصص",
    previous: "المرشدون السابقون",
    next: "المرشدون التاليون",
    discoverGuides: "اكتشف مرشدينا",
    storiesEyebrow: "ذكريات من الطريق",
    storiesTitle: "قصص المسافرين",
    storiesDescription: "معاينة للتجارب والذكريات التي يمكن للمسافرين مشاركتها.",
    tripTaken: "الرحلة",
    averageScore: "متوسط تقييم تجريبي",
    storyDisclaimer: "معاينة توضيحية فقط. استبدل القصص والتقييمات التجريبية بمراجعات ضيوف موثقة قبل النشر.",
    previousStory: "القصة السابقة",
    nextStory: "القصة التالية",
    metricsEyebrow: "سفرناما في لمحة",
    metricsTitle: "رحلات تصنع ذكريات",
    metricsDisclaimer: "أرقام توضيحية — استبدلها بإحصاءات الشركة الموثقة.",
    metrics: ["مسافرون سعداء", "وجهات", "رحلات مكتملة", "سنوات الخبرة"],
    currency: "PKR",
  },
} as const;

const destinations = [
  { name: "Hunza Valley", nameUr: "وادی ہنزہ", nameAr: "وادي هونزا", country: "Gilgit-Baltistan, Pakistan", countryUr: "گلگت بلتستان، پاکستان", countryAr: "جلجت بلتستان، باكستان", image: "photo-1464822759023-fed622ff2c3b", price: "45,000", slug: "hunza-valley" },
  { name: "Skardu", nameUr: "اسکردو", nameAr: "سكردو", country: "Gilgit-Baltistan, Pakistan", countryUr: "گلگت بلتستان، پاکستان", countryAr: "جلجت بلتستان، باكستان", image: "photo-1500530855697-b586d89ba3ee", price: "55,000", slug: "skardu" },
  { name: "Swat Valley", nameUr: "وادی سوات", nameAr: "وادي سوات", country: "Khyber Pakhtunkhwa, Pakistan", countryUr: "خیبر پختونخوا، پاکستان", countryAr: "خيبر بختونخوا، باكستان", image: "photo-1470770841072-f978cf4d019e", price: "35,000", slug: "swat-valley" },
  { name: "Fairy Meadows", nameUr: "فیری میڈوز", nameAr: "مروج الجنيات", country: "Gilgit-Baltistan, Pakistan", countryUr: "گلگت بلتستان، پاکستان", countryAr: "جلجت بلتستان، باكستان", image: "photo-1519681393784-d120267933ba", price: "65,000", slug: "fairy-meadows" },
  { name: "Naran Kaghan", nameUr: "ناران کاغان", nameAr: "ناران وكاغان", country: "Khyber Pakhtunkhwa, Pakistan", countryUr: "خیبر پختونخوا، پاکستان", countryAr: "خيبر بختونخوا، باكستان", image: "photo-1472396961693-142e6e269027", price: "32,000", slug: "naran-kaghan" },
  { name: "Neelum Valley", nameUr: "وادی نیلم", nameAr: "وادي نيلم", country: "Azad Kashmir, Pakistan", countryUr: "آزاد کشمیر، پاکستان", countryAr: "آزاد كشمير، باكستان", image: "photo-1441974231531-c6227db76b6e", price: "38,000", slug: "neelum-valley" },
] as const;

const packages = [
  { name: "Hunza Valley Escape", nameUr: "ہنزہ ویلی کا سفر", nameAr: "رحلة وادي هونزا", slug: "hunza-valley-escape", category: "Domestic", days: "7 Days / 6 Nights", daysUr: "7 دن / 6 راتیں", daysAr: "7 أيام / 6 ليالٍ", price: "85,000", rating: "4.9", badge: "Best Seller", badgeUr: "سب سے مقبول", badgeAr: "الأكثر مبيعاً", image: "photo-1464822759023-fed622ff2c3b" },
  { name: "Skardu Discovery", nameUr: "اسکردو کی دریافت", nameAr: "استكشاف سكردو", slug: "skardu-discovery", category: "Domestic", days: "6 Days / 5 Nights", daysUr: "6 دن / 5 راتیں", daysAr: "6 أيام / 5 ليالٍ", price: "95,000", rating: "4.8", badge: "Popular", badgeUr: "مقبول", badgeAr: "شائع", image: "photo-1500530855697-b586d89ba3ee" },
  { name: "Swat Nature Retreat", nameUr: "وادی سوات میں قدرتی قیام", nameAr: "استراحة الطبيعة في سوات", slug: "swat-nature-retreat", category: "Domestic", days: "5 Days / 4 Nights", daysUr: "5 دن / 4 راتیں", daysAr: "5 أيام / 4 ليالٍ", price: "65,000", rating: "4.8", badge: "Nature Escape", badgeUr: "قدرتی مناظر", badgeAr: "ملاذ الطبيعة", image: "photo-1470770841072-f978cf4d019e" },
  { name: "Fairy Meadows Trek", nameUr: "فیری میڈوز ٹریک", nameAr: "مسار مروج الجنيات", slug: "fairy-meadows-trek", category: "Group", days: "8 Days / 7 Nights", daysUr: "8 دن / 7 راتیں", daysAr: "8 أيام / 7 ليالٍ", price: "110,000", rating: "4.9", badge: "Adventure", badgeUr: "مہم جوئی", badgeAr: "مغامرة", image: "photo-1519681393784-d120267933ba" },
  { name: "Neelum Valley Tour", nameUr: "وادی نیلم کا ٹور", nameAr: "جولة وادي نيلم", slug: "neelum-valley-tour", category: "Domestic", days: "5 Days / 4 Nights", daysUr: "5 دن / 4 راتیں", daysAr: "5 أيام / 4 ليالٍ", price: "68,000", rating: "4.7", badge: "Scenic Escape", badgeUr: "خوبصورت سفر", badgeAr: "رحلة مناظر", image: "photo-1441974231531-c6227db76b6e" },
  { name: "Naran Kaghan Journey", nameUr: "ناران کاغان کا سفر", nameAr: "رحلة ناران وكاغان", slug: "naran-kaghan-journey", category: "Family", days: "4 Days / 3 Nights", daysUr: "4 دن / 3 راتیں", daysAr: "4 أيام / 3 ليالٍ", price: "55,000", rating: "4.8", badge: "Family Choice", badgeUr: "خاندانوں کی پسند", badgeAr: "اختيار العائلة", image: "photo-1472396961693-142e6e269027" },
  { name: "Northern Pakistan Explorer", nameUr: "شمالی پاکستان کی سیر", nameAr: "استكشاف شمال باكستان", slug: "northern-pakistan-explorer", category: "Group", days: "10 Days / 9 Nights", daysUr: "10 دن / 9 راتیں", daysAr: "10 أيام / 9 ليالٍ", price: "145,000", rating: "4.9", badge: "Long Journey", badgeUr: "طویل سفر", badgeAr: "رحلة طويلة", image: "photo-1500530855697-b586d89ba3ee" },
  { name: "Pakistan Family Holiday", nameUr: "پاکستان میں خاندانی تعطیلات", nameAr: "عطلة عائلية في باكستان", slug: "pakistan-family-holiday", category: "Family", days: "6 Days / 5 Nights", daysUr: "6 دن / 5 راتیں", daysAr: "6 أيام / 5 ليالٍ", price: "88,000", rating: "4.8", badge: "Family Choice", badgeUr: "خاندانوں کی پسند", badgeAr: "اختيار العائلة", image: "photo-1470770841072-f978cf4d019e" },
] as const;

const guides = [
  { name: "Mountain Guide", region: "Hunza & Gilgit", languages: "Urdu · English · Shina", rating: "4.9", specialty: "Mountain journeys", specialtyUr: "پہاڑی سفر", specialtyAr: "رحلات جبلية", image: "photo-1500648767791-00dcc994a43e" },
  { name: "Adventure Guide", region: "Skardu", languages: "Urdu · English · Balti", rating: "4.8", specialty: "Trekking adventures", specialtyUr: "ٹریکنگ کی مہمات", specialtyAr: "مغامرات المشي الجبلي", image: "photo-1506794778202-cad84cf45f1d" },
  { name: "Nature Guide", region: "Swat Valley", languages: "Urdu · English · Pashto", rating: "4.9", specialty: "Nature experiences", specialtyUr: "قدرتی تجربات", specialtyAr: "تجارب الطبيعة", image: "photo-1534528741775-53994a69daeb" },
  { name: "Cultural Guide", region: "Lahore & Islamabad", languages: "Urdu · English · Punjabi", rating: "4.8", specialty: "Culture & heritage", specialtyUr: "ثقافت اور ورثہ", specialtyAr: "الثقافة والتراث", image: "photo-1507003211169-0a1dd7228f2d" },
  { name: "Local Guide", region: "Neelum Valley", languages: "Urdu · English · Kashmiri", rating: "4.9", specialty: "Local experiences", specialtyUr: "مقامی تجربات", specialtyAr: "تجارب محلية", image: "photo-1544005313-94ddf0286df2" },
  { name: "Travel Guide", region: "Northern Pakistan", languages: "Urdu · English", rating: "4.8", specialty: "Custom journeys", specialtyUr: "حسبِ ضرورت سفر", specialtyAr: "رحلات مخصصة", image: "photo-1506794778202-cad84cf45f1d" },
] as const;

const stories = [
  { name: "Ayesha Khan", trip: "Hunza Valley Escape", tripUr: "ہنزہ ویلی کا سفر", tripAr: "رحلة وادي هونزا", quote: "The mountain views were unforgettable. The team helped us plan a smooth and memorable family trip.", quoteUr: "پہاڑوں کے نظارے ناقابلِ فراموش تھے۔ ٹیم نے ہمارے خاندان کے لیے آسان اور یادگار سفر ترتیب دیا۔", quoteAr: "كانت المناظر الجبلية لا تُنسى. ساعدنا الفريق في تنظيم رحلة عائلية سلسة ومميزة.", image: "photo-1534528741775-53994a69daeb", rating: "5.0" },
  { name: "Ahmed Raza", trip: "Skardu Discovery", tripUr: "اسکردو کی دریافت", tripAr: "استكشاف سكردو", quote: "A beautiful journey through breathtaking landscapes. The local guidance made the experience special.", quoteUr: "دلکش مناظر کے درمیان خوبصورت سفر۔ مقامی رہنمائی نے تجربے کو خاص بنا دیا۔", quoteAr: "رحلة جميلة وسط مناظر خلابة، وجعلت الإرشادات المحلية التجربة مميزة.", image: "photo-1500648767791-00dcc994a43e", rating: "5.0" },
  { name: "Sara Malik", trip: "Swat Nature Retreat", tripUr: "وادی سوات میں قدرتی قیام", tripAr: "استراحة الطبيعة في سوات", quote: "A peaceful escape with lovely scenery and a thoughtfully planned itinerary.", quoteUr: "خوبصورت مناظر اور سوچے سمجھے پروگرام کے ساتھ پُرسکون سفر۔", quoteAr: "عطلة هادئة بمناظر جميلة وبرنامج رحلة مدروس.", image: "photo-1544005313-94ddf0286df2", rating: "4.9" },
] as const;

const metrics = [
  { value: 1200, suffix: "+", labelIndex: 0 },
  { value: 25, suffix: "+", labelIndex: 1 },
  { value: 80, suffix: "+", labelIndex: 2 },
  { value: 8, suffix: "+", labelIndex: 3 },
] as const;

export function HomePageRequirements() {
  const { language } = useLanguage();
  const { formatCurrency } = useCurrency();
  const copy = translations[language];

  const [activeCategory, setActiveCategory] = useState("Domestic");
  const [guideStart, setGuideStart] = useState(0);
  const [storyIndex, setStoryIndex] = useState(0);
  const [countdown, setCountdown] = useState([0, 0, 0, 0]);
  const [animatedMetrics, setAnimatedMetrics] = useState([0, 0, 0, 0]);

  const isRtl = language !== "en";

  const filteredPackages = packages.filter(
    (item) => item.category === activeCategory,
  );

  useEffect(() => {
    const update = () => {
      const target = new Date("2026-12-31T23:59:59+05:00").getTime();
      const remaining = Math.max(0, target - Date.now());

      setCountdown([
        Math.floor(remaining / 86400000),
        Math.floor((remaining / 3600000) % 24),
        Math.floor((remaining / 60000) % 60),
        Math.floor((remaining / 1000) % 60),
      ]);
    };

    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const start = window.setTimeout(() => {
      setAnimatedMetrics(metrics.map((item) => item.value));
    }, 150);

    return () => window.clearTimeout(start);
  }, []);

  const visibleGuides = Array.from(
    { length: 3 },
    (_, index) => guides[(guideStart + index) % guides.length],
  );

  const previousGuide = () =>
    setGuideStart((current) => (current + guides.length - 1) % guides.length);

  const nextGuide = () =>
    setGuideStart((current) => (current + 1) % guides.length);

  const previousStory = () =>
    setStoryIndex((current) => (current + stories.length - 1) % stories.length);

  const nextStory = () =>
    setStoryIndex((current) => (current + 1) % stories.length);

  return (
    <div dir={isRtl ? "rtl" : "ltr"}>

      {/* 03 — Featured destinations */}
      <section data-reveal className="mx-auto max-w-[1440px] px-6 py-24 md:px-12 lg:px-20">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="text-xs font-bold tracking-[.3em] text-[#B6AA4E]">{copy.featuredEyebrow}</p>
            <h2 className="mt-3 text-3xl font-semibold text-[#002358] md:text-5xl">{copy.featuredTitle}</h2>
            <p className="mt-3 max-w-xl text-sm leading-7 text-[#576277] md:text-base">{copy.featuredDescription}</p>
          </div>
          <Link href="/explore" className="text-sm font-bold text-[#04439A] hover:underline">
            {copy.discover} ↗
          </Link>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {destinations.map((item) => (
            <Link
              href={`/destinations/${item.slug}`}
              key={item.slug}
              className="group relative min-h-[350px] overflow-hidden rounded-2xl bg-[#002358]"
            >
              <div
                className="absolute inset-0 bg-cover bg-center transition duration-700 group-hover:scale-110"
                style={{ backgroundImage: `url("${imageUrl(item.image, 900)}")` }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#00152f]/95 via-[#00152f]/20 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-7 text-white">
                <p className="text-xs text-white/75">{language === "ur" ? item.countryUr : language === "ar" ? item.countryAr : item.country}</p>
                <h3 className="mt-2 text-2xl font-semibold">{language === "ur" ? item.nameUr : language === "ar" ? item.nameAr : item.name}</h3>
                <p className="mt-3 text-sm font-semibold text-[#D5C879]">
                  {copy.from} {formatCurrency(Number(item.price.replace(/,/g, "")))}
                </p>
                <span className="mt-4 inline-flex text-sm font-semibold">
                  {copy.discover} ↗
                </span>
              </div>
            </Link>
          ))}
        </div>
        <p className="mt-4 text-xs text-[#8BA6C0]">{copy.preview} · {copy.price}</p>
      </section>

      {/* 04 — Popular tour packages */}
      <section data-reveal className="bg-[#EAF1F8] py-24">
        <div className="mx-auto max-w-[1440px] px-6 md:px-12 lg:px-20">
          <div className="text-center">
            <p className="text-xs font-bold tracking-[.3em] text-[#B6AA4E]">{copy.packagesEyebrow}</p>
            <h2 className="mt-3 text-3xl font-semibold text-[#002358] md:text-5xl">{copy.packagesTitle}</h2>
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-[#576277]">{copy.packagesDescription}</p>
          </div>

          <div className="mt-9 flex flex-wrap justify-center gap-2">
            {copy.tabs.map((label, index) => {
              const category = ["International", "Domestic", "Honeymoon", "Family", "Group"][index];
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setActiveCategory(category)}
                  className={`rounded-full px-5 py-3 text-sm font-semibold transition ${
                    activeCategory === category
                      ? "bg-[#002358] text-white"
                      : "border border-[#CBD7E3] bg-white text-[#576277] hover:border-[#04439A]"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          {filteredPackages.length > 0 ? (
            <div className="mt-9 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {filteredPackages.map((item) => (
                <article key={item.slug} className="group overflow-hidden rounded-2xl bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl">
                  <Link href={`/tours/${item.slug}`}>
                    <div className="relative h-56 overflow-hidden">
                      <div className="absolute inset-0 bg-cover bg-center transition duration-700 group-hover:scale-110" style={{ backgroundImage: `url("${imageUrl(item.image, 700)}")` }} />
                      <span className="absolute top-4 start-4 rounded-full bg-[#D5C879] px-3 py-1.5 text-[10px] font-bold text-[#002358]">
                        {language === "ur" ? item.badgeUr : language === "ar" ? item.badgeAr : item.badge}
                      </span>
                      <span className="absolute bottom-4 end-4 rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-[#002358]">
                        ★ {item.rating}
                      </span>
                    </div>
                    <div className="p-5">
                      <h3 className="min-h-12 text-lg font-semibold text-[#002358]">{language === "ur" ? item.nameUr : language === "ar" ? item.nameAr : item.name}</h3>
                      <p className="mt-3 text-xs text-[#576277]">{copy.duration}: {language === "ur" ? item.daysUr : language === "ar" ? item.daysAr : item.days}</p>
                      <div className="mt-4 border-t border-[#EAF1F8] pt-4">
                        <p className="text-[10px] uppercase tracking-wider text-[#8BA6C0]">{copy.price}</p>
                        <p className="mt-1 text-lg font-bold text-[#04439A]">{formatCurrency(Number(item.price.replace(/,/g, "")))}</p>
                      </div>
                      <span className="mt-4 inline-flex text-sm font-bold text-[#04439A]">{copy.explorePackage} ↗</span>
                    </div>
                  </Link>
                </article>
              ))}
            </div>
          ) : (
            <div className="mt-9 rounded-2xl border border-dashed border-[#CBD7E3] bg-white p-12 text-center text-sm text-[#576277]">
              {copy.empty}
            </div>
          )}

          <p className="mt-5 text-center text-xs text-[#8BA6C0]">
            {copy.preview} · {copy.rating} · {copy.price}
          </p>

          <div className="mt-10 text-center">
            <Link href="/tours" className="inline-flex rounded-full bg-[#002358] px-8 py-4 text-sm font-bold text-white hover:bg-[#04439A]">
              {copy.allPackages} ↗
            </Link>
          </div>
        </div>
      </section>

      {/* 05 — Why choose Safarnama */}
      <section data-reveal className="mx-auto max-w-[1440px] px-6 py-24 md:px-12 lg:px-20">
        <div className="grid gap-12 lg:grid-cols-[.85fr_1.15fr] lg:items-center">
          <div>
            <p className="text-xs font-bold tracking-[.3em] text-[#B6AA4E]">{copy.whyEyebrow}</p>
            <h2 className="mt-3 text-3xl font-semibold leading-tight text-[#002358] md:text-5xl">{copy.whyTitle}</h2>
            <p className="mt-5 text-base leading-8 text-[#576277]">{copy.whyDescription}</p>
          </div>

          <div className="grid gap-7 sm:grid-cols-2">
            {copy.benefits.map(([title, description], index) => (
              <article key={title} className="border-t border-[#DCE5EE] pt-5">
                <span className="text-2xl" aria-hidden="true">
                  {["✓", "◈", "✈", "◷", "⌖", "＋"][index]}
                </span>
                <h3 className="mt-3 text-lg font-semibold text-[#002358]">{title}</h3>
                <p className="mt-2 text-sm leading-7 text-[#576277]">{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 06 — How it works */}
      <section data-reveal className="bg-[#002358] py-24 text-white">
        <div className="mx-auto max-w-[1440px] px-6 md:px-12 lg:px-20">
          <div className="text-center">
            <p className="text-xs font-bold tracking-[.3em] text-[#D5C879]">{copy.howEyebrow}</p>
            <h2 className="mt-3 text-3xl font-semibold md:text-5xl">{copy.howTitle}</h2>
            <p className="mt-4 text-sm text-white/65">{copy.howDescription}</p>
          </div>

          <div className="mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            {copy.steps.map(([title, description], index) => (
              <article key={title} className="border-t border-white/25 pt-6">
                <span className="text-4xl font-light text-[#B6AA4E]">0{index + 1}</span>
                <h3 className="mt-5 text-xl font-semibold">{title}</h3>
                <p className="mt-3 text-sm leading-7 text-white/65">{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 07 — Seasonal offers */}
      <section data-reveal className="relative overflow-hidden bg-[#578398] px-6 py-24 text-white md:px-12">
        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: `url("${imageUrl("photo-1470770841072-f978cf4d019e", 1600)}")`, backgroundSize: "cover", backgroundPosition: "center" }} />
        <div className="relative mx-auto max-w-[1280px]">
          <p className="text-xs font-bold tracking-[.3em] text-white/80">{copy.seasonalEyebrow}</p>
          <h2 className="mt-3 text-3xl font-semibold md:text-5xl">{copy.seasonalTitle}</h2>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-white/85">{copy.seasonalDescription}</p>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {copy.offers.map(([title, description, slug], index) => (
              <article key={slug} className="rounded-2xl border border-white/25 bg-[#002358]/35 p-6 backdrop-blur-sm">
                <span className="text-3xl" aria-hidden="true">{["☾", "☀", "❄"][index]}</span>
                <h3 className="mt-4 text-xl font-semibold">{title}</h3>
                <p className="mt-3 min-h-14 text-sm leading-7 text-white/75">{description}</p>
                <Link href={`/tours?season=${slug}`} className="mt-5 inline-flex rounded-full bg-white px-5 py-3 text-sm font-bold text-[#002358] hover:bg-[#D5C879]">
                  {copy.viewOffer} ↗
                </Link>
              </article>
            ))}
          </div>

          <div className="mt-10 rounded-2xl border border-white/30 bg-[#002358]/30 p-6 backdrop-blur-sm">
            <p className="text-center text-xs font-bold tracking-[.2em]">{copy.offerEnds}</p>
            <div className="mt-5 flex flex-wrap justify-center gap-8 text-center">
              {countdown.map((value, index) => (
                <div key={index}>
                  <p className="text-3xl font-semibold tabular-nums md:text-4xl">{String(value).padStart(2, "0")}</p>
                  <p className="mt-1 text-xs text-white/75">{[copy.days, copy.hours, copy.minutes, copy.seconds][index]}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 08 — Meet our guides */}
      <section data-reveal className="mx-auto max-w-[1440px] px-6 py-24 md:px-12 lg:px-20">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="text-xs font-bold tracking-[.3em] text-[#B6AA4E]">{copy.guidesEyebrow}</p>
            <h2 className="mt-3 text-3xl font-semibold text-[#002358] md:text-5xl">{copy.guidesTitle}</h2>
            <p className="mt-3 text-sm text-[#576277]">{copy.guidesDescription}</p>
          </div>

          <div className="flex gap-2">
            <button type="button" aria-label={copy.previous} onClick={previousGuide} className="h-11 w-11 rounded-full border border-[#CBD7E3] text-[#002358] hover:bg-[#EAF1F8]">←</button>
            <button type="button" aria-label={copy.next} onClick={nextGuide} className="h-11 w-11 rounded-full border border-[#CBD7E3] text-[#002358] hover:bg-[#EAF1F8]">→</button>
          </div>
        </div>

        <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visibleGuides.map((guide) => (
            <article key={guide.name} className="overflow-hidden rounded-2xl border border-[#E0E8F0] bg-white">
              <div className="h-72 overflow-hidden bg-[#EAF1F8]">
                <div className="h-full w-full bg-cover bg-center transition duration-700 hover:scale-105" style={{ backgroundImage: `url("${imageUrl(guide.image, 700)}")` }} />
              </div>
              <div className="p-5">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-xs font-bold text-[#B6AA4E]">★ {guide.rating}</p>
                  <span className="text-[10px] text-[#8BA6C0]">{copy.guideRating}</span>
                </div>
                <h3 className="mt-3 text-xl font-semibold text-[#002358]">{guide.name}</h3>
                <p className="mt-1 text-sm text-[#576277]">{guide.region}</p>
                <p className="mt-4 text-xs font-bold text-[#04439A]">{copy.guideSpecialty}: {language === "ur" ? guide.specialtyUr : language === "ar" ? guide.specialtyAr : guide.specialty}</p>
                <p className="mt-2 text-xs leading-6 text-[#576277]">{copy.languages}: {guide.languages}</p>
              </div>
            </article>
          ))}
        </div>

        <p className="mt-4 text-xs text-[#8BA6C0]">{copy.preview}</p>
        <div className="mt-8 text-center">
          <Link href="/guides" className="text-sm font-bold text-[#04439A] hover:underline">{copy.discoverGuides} ↗</Link>
        </div>
      </section>

      {/* 09 — Traveller stories */}
      <section data-reveal className="bg-[#EAF1F8] py-24">
        <div className="mx-auto max-w-[1000px] px-6 text-center">
          <p className="text-xs font-bold tracking-[.3em] text-[#B6AA4E]">{copy.storiesEyebrow}</p>
          <h2 className="mt-3 text-3xl font-semibold text-[#002358] md:text-5xl">{copy.storiesTitle}</h2>
          <p className="mt-4 text-sm text-[#576277]">{copy.storiesDescription}</p>

          <div className="mt-10 rounded-3xl bg-white px-7 py-10 shadow-sm md:px-16">
            <div className="flex flex-wrap items-center justify-center gap-5">
              <div className="h-20 w-20 overflow-hidden rounded-full bg-[#EAF1F8]">
                <div className="h-full w-full bg-cover bg-center" style={{ backgroundImage: `url("${imageUrl(stories[storyIndex].image, 250)}")` }} />
              </div>
              <div className="text-start">
                <h3 className="text-lg font-semibold text-[#002358]">{stories[storyIndex].name}</h3>
                <p className="mt-1 text-xs text-[#576277]">{copy.tripTaken}: {language === "ur" ? stories[storyIndex].tripUr : language === "ar" ? stories[storyIndex].tripAr : stories[storyIndex].trip}</p>
                <p className="mt-1 text-sm tracking-widest text-[#B6AA4E]">★★★★★ <span className="text-xs tracking-normal text-[#576277]">{stories[storyIndex].rating}/5</span></p>
              </div>
            </div>

            <p className="mx-auto mt-8 max-w-2xl text-xl leading-9 text-[#002358] md:text-2xl">
              “{language === "ur" ? stories[storyIndex].quoteUr : language === "ar" ? stories[storyIndex].quoteAr : stories[storyIndex].quote}”
            </p>

            <div className="mt-8 flex justify-center gap-5">
              <button type="button" aria-label={copy.previousStory} onClick={previousStory} className="h-10 w-10 rounded-full border border-[#CBD7E3] text-[#002358]">←</button>
              <span className="self-center text-xs text-[#576277]">{storyIndex + 1} / {stories.length}</span>
              <button type="button" aria-label={copy.nextStory} onClick={nextStory} className="h-10 w-10 rounded-full border border-[#CBD7E3] text-[#002358]">→</button>
            </div>
          </div>

          <div className="mt-7 inline-flex flex-wrap items-center justify-center gap-3 rounded-full bg-white px-6 py-3 shadow-sm">
            <span className="text-2xl font-bold text-[#002358]">4.9/5</span>
            <span className="text-sm text-[#B6AA4E]">★★★★★</span>
            <span className="text-xs text-[#576277]">{copy.averageScore}</span>
          </div>

          <p className="mx-auto mt-5 max-w-2xl text-xs leading-6 text-[#8BA6C0]">{copy.storyDisclaimer}</p>
          <Link href="/reviews" className="mt-5 inline-flex text-sm font-bold text-[#04439A] hover:underline">{copy.storiesTitle} ↗</Link>
        </div>
      </section>

      {/* 10 — Company numbers */}
      <section data-reveal className="bg-[#002358] py-20 text-white">
        <div className="mx-auto max-w-[1280px] px-6 md:px-12">
          <div className="text-center">
            <p className="text-xs font-bold tracking-[.3em] text-[#D5C879]">{copy.metricsEyebrow}</p>
            <h2 className="mt-3 text-3xl font-semibold md:text-4xl">{copy.metricsTitle}</h2>
          </div>

          <div className="mt-12 grid grid-cols-2 gap-8 text-center md:grid-cols-4">
            {metrics.map((item, index) => (
              <div key={item.labelIndex}>
                <p className="text-4xl font-light tracking-tight text-[#D5C879] md:text-5xl">
                  {animatedMetrics[index].toLocaleString(language === "en" ? "en" : language === "ur" ? "ur-PK" : "ar")}+
                </p>
                <p className="mt-3 text-sm text-white/75">{copy.metrics[index]}</p>
              </div>
            ))}
          </div>

          <p className="mt-8 text-center text-xs text-white/50">{copy.metricsDisclaimer}</p>
        </div>
      </section>

    </div>
  );
}