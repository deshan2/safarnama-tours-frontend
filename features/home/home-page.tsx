
"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { useLanguage } from "@/context/language-context";
import { HomePageRequirements } from "@/features/home/home-page-requirements";

const destinations = [
  { name: "Hunza Valley", country: "Gilgit-Baltistan, Pakistan", image: "photo-1464822759023-fed622ff2c3b", tagKey: "mountainEscape" },
  { name: "Skardu", country: "Gilgit-Baltistan, Pakistan", image: "photo-1500530855697-b586d89ba3ee", tagKey: "natureAdventure" },
  { name: "Swat Valley", country: "Khyber Pakhtunkhwa, Pakistan", image: "photo-1470770841072-f978cf4d019e", tagKey: "greenValleys" },
  { name: "Fairy Meadows", country: "Gilgit-Baltistan, Pakistan", image: "photo-1519681393784-d120267933ba", tagKey: "mountainWonder" },
  { name: "Naran Kaghan", country: "Khyber Pakhtunkhwa, Pakistan", image: "photo-1472396961693-142e6e269027", tagKey: "alpineJourney" },
  { name: "Neelum Valley", country: "Azad Kashmir, Pakistan", image: "photo-1441974231531-c6227db76b6e", tagKey: "hiddenParadise" },
] as const;

const blogPosts = [
  { titleKey: "blogHunza", categoryKey: "destinationsCategory", dateKey: "travelInspiration", image: "photo-1464822759023-fed622ff2c3b", slug: "journey-through-hunza" },
  { titleKey: "blogSkardu", categoryKey: "travelGuidesCategory", dateKey: "destinationGuide", image: "photo-1500530855697-b586d89ba3ee", slug: "discover-skardu" },
  { titleKey: "blogPakistan", categoryKey: "travelTipsCategory", dateKey: "travelTipsCategory", image: "photo-1470770841072-f978cf4d019e", slug: "northern-pakistan-adventure" },
] as const;

const imageUrl = (id: string, width = 900) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=85`;

export default function HomePage() {
  const router = useRouter();
  const { t, language } = useLanguage();

  const [heroIndex, setHeroIndex] = useState(0);
  const [packageCategory, setPackageCategory] = useState("All");
  const [storyIndex, setStoryIndex] = useState(0);
  const [guideStart, setGuideStart] = useState(0);
  const [destination, setDestination] = useState("");
  const [month, setMonth] = useState("");
  const [travellers, setTravellers] = useState("2");
  const [budget, setBudget] = useState("");
  const [email, setEmail] = useState("");
  const [newsletterMessage, setNewsletterMessage] = useState("");
const isArabic = language === "ar";
  const isUrdu = language === "ur";

  const localText = {
    nights: isArabic ? "ليالٍ" : isUrdu ? "راتیں" : "Nights",
    show: isArabic ? "عرض القصة" : isUrdu ? "کہانی دکھائیں" : "Show story",
    previous: isArabic ? "السابق" : isUrdu ? "پچھلا" : "Previous",
    next: isArabic ? "التالي" : isUrdu ? "اگلا" : "Next",
    illustrative: isArabic ? "معاينة توضيحية" : isUrdu ? "مثالی پیش نظارہ" : "Illustrative preview",
    reviewsNote: isArabic
      ? "ستظهر تقييمات الضيوف والمراجعات الموثقة هنا عند توفرها."
      : isUrdu
        ? "مہمانوں کی درجہ بندی اور تصدیق شدہ جائزے دستیاب ہونے پر یہاں دکھائے جائیں گے۔"
        : "Guest ratings and verified reviews will appear here when available.",
    supportedLanguages: isArabic ? "اللغات المدعومة" : isUrdu ? "معاون زبانیں" : "Supported languages",
    supportedCurrencies: isArabic ? "العملات المدعومة" : isUrdu ? "معاون کرنسیاں" : "Supported currencies",
    websitePages: isArabic ? "صفحات الموقع" : isUrdu ? "ویب سائٹ کے صفحات" : "Public website pages",
    journeys: isArabic ? "رحلات لاكتشافها" : isUrdu ? "دریافت کے لیے سفر" : "Journeys to discover",
    subscribe: isArabic ? "اشترك" : isUrdu ? "سبسکرائب کریں" : "Subscribe",
    whatsapp: isArabic ? "تواصل عبر واتساب" : isUrdu ? "واٹس ایپ پر بات کریں" : "Chat on WhatsApp",
    contact: isArabic ? "اتصل بنا" : isUrdu ? "ہم سے رابطہ کریں" : "Contact us",
    heroTaglines: [
      isArabic
        ? "حيث تلتقي الجبال باللحظات التي لا تُنسى."
        : isUrdu
          ? "جہاں پہاڑ ناقابل فراموش لمحوں سے ملتے ہیں۔"
          : "Where mountains meet unforgettable moments.",
      isArabic
        ? "اعثر على طريقك عبر المناظر الطبيعية الخلابة."
        : isUrdu
          ? "دلکش مناظر میں اپنا راستہ تلاش کریں۔"
          : "Find your own path through breathtaking landscapes.",
      isArabic
        ? "اكتشف الطبيعة والثقافة والملاذات الهادئة."
        : isUrdu
          ? "قدرت، ثقافت اور پُرسکون مقامات دریافت کریں۔"
          : "Discover nature, culture and peaceful escapes.",
    ],
  };

  useEffect(() => {
    const timer = window.setInterval(() => {
      setHeroIndex((current) => (current + 1) % 3);
    }, 6500);

    return () => window.clearInterval(timer);
  }, []);
function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const params = new URLSearchParams();

    if (destination) params.set("destination", destination);
    if (month) params.set("month", month);
    if (travellers) params.set("travellers", travellers);
    if (budget) params.set("budget", budget);

    router.push(`/explore?${params.toString()}`);
  }

  function handleNewsletter(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!email.trim()) return;

    setNewsletterMessage(t("newsletterThanks"));
    setEmail("");
  }

  const heroSlides = [
    { name: "Hunza Valley", nameKey: "hunzaPlace", image: "photo-1464822759023-fed622ff2c3b" },
    { name: "Skardu", nameKey: "skarduPlace", image: "photo-1500530855697-b586d89ba3ee" },
    { name: "Swat Valley", nameKey: "swatPlace", image: "photo-1470770841072-f978cf4d019e" },
  ] as const;

  return (
    <main
      className="min-h-screen overflow-hidden bg-[#F9FDFD] text-[#0B1E38]"
      dir={language === "en" ? "ltr" : "rtl"}
    >
      <SiteHeader />

      {/* 01 — Hero slider */}
      <section data-reveal className="relative flex min-h-[760px] h-screen max-h-[1000px] items-center overflow-hidden bg-[#002358]">
        {heroSlides.map((slide, index) => (
          <div
            key={slide.name}
            className={`absolute inset-0 transition-opacity duration-1000 ${
              heroIndex === index
                ? "opacity-100"
                : "pointer-events-none opacity-0"
            }`}
            style={{
              backgroundImage: `linear-gradient(90deg, rgba(0,20,48,.76), rgba(0,35,88,.25), rgba(0,20,48,.15)), url("${imageUrl(slide.image, 2000)}")`,
              backgroundPosition: "center",
              backgroundSize: "cover",
            }}
          />
        ))}

        <div className="relative z-10 mx-auto w-full max-w-[1440px] px-6 pb-16 pt-28 md:px-12 lg:px-20">
          <p className="mb-4 text-xs font-semibold tracking-[0.42em] text-[#D5C879] md:text-sm">
            {t("journeyIntro")}
          </p>

          <h1 className="select-none text-[76px] font-light leading-[.9] tracking-[-.075em] text-white sm:text-[110px] md:text-[150px] lg:text-[200px]">
            {t("explore").toUpperCase()}
          </h1>

          <div className="mt-7 max-w-xl text-white">
            <p className="text-3xl font-medium tracking-tight md:text-4xl">
              {t(heroSlides[heroIndex].nameKey)}
            </p>

            <p className="mt-3 max-w-lg text-base leading-7 text-white/85 md:text-[22px] md:leading-9">
              {localText.heroTaglines[heroIndex]}
            </p>

            <Link
              href="/explore"
              className="mt-8 inline-flex items-center gap-3 rounded-full bg-blue-400 px-8 py-4 text-sm font-bold text-black transition hover:-translate-y-1 hover:bg-[#6898c9]"
            >
              {t("heroButton")} <span aria-hidden="true">↗</span>
            </Link>
          </div>

          <div className="mt-12 flex items-center gap-3">
            {heroSlides.map((slide, index) => (
              <button
                key={slide.name}
                type="button"
                aria-label={`${localText.show} ${t(slide.nameKey)}`}
                onClick={() => setHeroIndex(index)}
                className={`h-1.5 rounded-full transition-all ${
                  heroIndex === index ? "w-12 bg-white" : "w-6 bg-white/45"
                }`}
              />
            ))}

            <span className="ml-3 text-xs tracking-[.2em] text-white/70">
              0{heroIndex + 1} / 03
            </span>
          </div>
        </div>

        <div className="absolute bottom-8 right-8 hidden text-xs tracking-[.3em] text-white/70 md:block">
          {t("scrollDiscover")} ↓
        </div>
      </section>

      {/* 02 — Quick search */}
      <section data-reveal className="relative z-20 mx-auto -mt-8 max-w-[1280px] px-5 md:px-8">
        <form
          onSubmit={handleSearch}
          className="grid gap-3 rounded-2xl border border-[#E0E8F0] bg-white p-5 shadow-[0_20px_60px_rgba(0,35,88,.13)] md:grid-cols-2 md:p-7 lg:grid-cols-[1.3fr_1fr_.8fr_1fr_auto] lg:items-end"
        >
          <label className="block text-xs font-bold uppercase tracking-wider text-[#576277]">
            {t("destination")}
            <select
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              className="mt-2 h-12 w-full rounded-lg border border-[#DCE5EE] bg-[#F9FDFD] px-3 text-sm font-medium normal-case tracking-normal text-[#0B1E38] outline-none focus:border-[#04439A]"
            >
              <option value="">{t("whereToGo")}</option>
              {destinations.map((item) => (
                <option key={item.name} value={item.name}>
                  {item.name}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-xs font-bold uppercase tracking-wider text-[#576277]">
            {t("travelMonth")}
            <input
              type="month"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              className="mt-2 h-12 w-full rounded-lg border border-[#DCE5EE] bg-[#F9FDFD] px-3 text-sm font-medium normal-case tracking-normal text-[#0B1E38] outline-none focus:border-[#04439A]"
            />
          </label>

          <label className="block text-xs font-bold uppercase tracking-wider text-[#576277]">
            {t("travellers")}
            <select
              value={travellers}
              onChange={(e) => setTravellers(e.target.value)}
              className="mt-2 h-12 w-full rounded-lg border border-[#DCE5EE] bg-[#F9FDFD] px-3 text-sm font-medium normal-case tracking-normal text-[#0B1E38] outline-none focus:border-[#04439A]"
            >
              {[1, 2, 3, 4, 5, 6, 7, 8].map((number) => (
                <option key={number} value={number}>
                  {number} {number === 1 ? t("traveller") : t("travellerPlural")}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-xs font-bold uppercase tracking-wider text-[#576277]">
            {t("budget")}
            <select
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              className="mt-2 h-12 w-full rounded-lg border border-[#DCE5EE] bg-[#F9FDFD] px-3 text-sm font-medium normal-case tracking-normal text-[#0B1E38] outline-none focus:border-[#04439A]"
            >
              <option value="">{t("anyBudget")}</option>
              <option value="budget">{t("budgetFriendly")}</option>
              <option value="mid-range">{t("midRange")}</option>
              <option value="premium">{t("premium")}</option>
            </select>
          </label>

          <button
            type="submit"
            className="h-12 rounded-lg bg-[#04439A] px-7 text-sm font-bold text-white transition hover:bg-[#002358]"
          >
            {t("findTrip")} <span aria-hidden="true">↗</span>
          </button>
        </form>
      </section>
      <HomePageRequirements />



      {/* 11 — Latest blog posts */}
      <section data-reveal className="mx-auto max-w-[1440px] px-6 py-24 md:px-12 lg:px-20">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="text-xs font-bold tracking-[.3em] text-[#B6AA4E]">
              {t("notesFromJourney")}
            </p>

            <h2 className="mt-3 text-3xl font-semibold text-[#002358] md:text-5xl">
              {t("latestJournal")}
            </h2>

            <p className="mt-3 text-sm text-[#576277]">
              {t("latestJournalDescription")}
            </p>
          </div>

          <Link
            href="/blog"
            className="text-sm font-bold text-[#04439A] hover:underline"
          >
            {t("visitJournal")} ↗
          </Link>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {blogPosts.map((post) => (
            <article
              key={post.slug}
              className="group overflow-hidden rounded-2xl border border-[#E0E8F0] bg-white"
            >
              <Link href={`/blog/${post.slug}`}>
                <div className="h-64 overflow-hidden bg-[#EAF1F8]">
                  <div
                    className="h-full w-full bg-cover bg-center transition duration-700 group-hover:scale-105"
                    style={{
                      backgroundImage: `url("${imageUrl(post.image, 800)}")`,
                    }}
                  />
                </div>

                <div className="p-6">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#B6AA4E]">
                    {t(post.categoryKey)}
                  </p>

                  <h3 className="mt-3 text-xl font-semibold leading-8 text-[#002358]">
                    {t(post.titleKey)}
                  </h3>

                  <p className="mt-4 text-xs text-[#8BA6C0]">
                    {t(post.dateKey)}
                  </p>

                  <span className="mt-5 inline-flex text-sm font-bold text-[#04439A]">
                    {t("readArticleLink")} ↗
                  </span>
                </div>
              </Link>
            </article>
          ))}
        </div>
      </section>

      {/* 12 — Newsletter and WhatsApp */}
      <section data-reveal className="bg-[#EAF1F8] px-6 py-20 md:px-12">
        <div className="mx-auto grid max-w-[1280px] gap-10 rounded-3xl bg-white p-7 shadow-sm md:p-12 lg:grid-cols-[1.2fr_.8fr] lg:items-center">
          <div>
            <p className="text-xs font-bold tracking-[.3em] text-[#B6AA4E]">
              {t("stayInspired")}
            </p>

            <h2 className="mt-3 text-3xl font-semibold text-[#002358] md:text-4xl">
              {t("stayInspiredTitle")}
            </h2>

            <p className="mt-4 max-w-xl text-sm leading-7 text-[#576277]">
              {t("newsletterDescription")}
            </p>

            <form
              onSubmit={handleNewsletter}
              className="mt-7 flex max-w-xl flex-col gap-3 sm:flex-row"
            >
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t("emailPlaceholder")}
                className="h-13 min-w-0 flex-1 rounded-full border border-[#DCE5EE] bg-[#F9FDFD] px-5 text-sm outline-none focus:border-[#04439A]"
              />

              <button
                type="submit"
                className="rounded-full bg-[#04439A] px-7 py-4 text-sm font-bold text-white hover:bg-[#002358]"
              >
                {localText.subscribe} ↗
              </button>
            </form>

            {newsletterMessage && (
              <p role="status" className="mt-3 text-xs text-[#4F8A3C]">
                {newsletterMessage}
              </p>
            )}

            <p className="mt-3 text-xs text-[#8BA6C0]">
              {t("newsletterDisclaimer")}
            </p>
          </div>

          <div className="rounded-2xl bg-[#002358] p-8 text-white">
            <p className="text-xs font-bold tracking-[.25em] text-[#D5C879]">
              {t("planTogether")}
            </p>

            <h3 className="mt-3 text-2xl font-semibold">
              {t("journeyInMind")}
            </h3>

            <p className="mt-3 text-sm leading-7 text-white/70">
              {t("planTogetherDescription")}
            </p>

            <a
              href="https://wa.me/?text=Hello%20Safarnama%20Tours%2C%20I%20would%20like%20to%20plan%20a%20trip."
              target="_blank"
              rel="noreferrer"
              className="mt-7 inline-flex rounded-full bg-blue-400 px-7 py-3.5 text-sm font-bold text-[#002358] hover:bg-[#3586d6]"
            >
              {localText.whatsapp} ↗
            </a>

            <Link
              href="/contact"
              className="ml-4 mt-7 inline-flex text-sm font-semibold text-white underline underline-offset-4"
            >
              {localText.contact}
            </Link>
          </div>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
