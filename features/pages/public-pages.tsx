"use client";

import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowRight, ArrowUpRight, CalendarDays, Check, ChevronDown, Download, Heart, MapPin, MessageCircle, Plus, Search, Star, Users, X } from "lucide-react";
import { useCurrency } from "@/hooks/use-currency";
import { useLanguage } from "@/context/language-context";
import { apiRequest } from "@/lib/api";
import { articles, blogHeadings, countryInfo, destinationAttractions, faqItems, guides, legalSections, localizedField, milestones, packages, photo, places, sampleReviews, tourExclusions, tourHighlights, tourInclusions, tourItinerary } from "./page-data";
import { ButtonLink, DemoForm, Hero, ImageCard, Notice, PageIntro, SectionTitle, TourCard, useCopy, Shell } from "./page-ui";

export function ToursPage() {
  const t=useCopy(); const {formatCurrency}=useCurrency(); const [category,setCategory]=useState("All"); const [query,setQuery]=useState(""); const [sort,setSort]=useState("popular"); const [maxPrice,setMaxPrice]=useState(800000); const [compared,setCompared]=useState<string[]>([]);
  const categories=["All","International","Domestic","Honeymoon","Family","Group"];
  const visible=useMemo(()=>packages.filter(p=>(category==="All"||p.category===category)&&`${p.title} ${p.place}`.toLowerCase().includes(query.toLowerCase())&&p.price<=maxPrice).sort((a,b)=>sort==="priceLow"?a.price-b.price:sort==="priceHigh"?b.price-a.price:b.rating-a.rating),[category,query,sort,maxPrice]);
  function toggleCompare(slug:string){setCompared(old=>old.includes(slug)?old.filter(x=>x!==slug):old.length<3?[...old,slug]:old);}
  return <Shell><PageIntro title={t("tours")} subtitle={t("discover")} image="photo-1464822759023-fed622ff2c3b"/><section className="container py-12 md:py-16"><div className="mb-8 grid gap-4 rounded-2xl bg-[#EAF1F8] p-5 md:grid-cols-[1fr_auto] md:items-center"><label className="flex items-center gap-3 rounded-xl bg-white px-4"><Search size={18} className="text-[#578398]"/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder={t("searchTrips")} className="h-12 w-full bg-transparent outline-none"/></label><label className="flex items-center gap-3 text-sm">{t("sort")}<select value={sort} onChange={e=>setSort(e.target.value)} className="form-control !w-auto"><option value="popular">{t("popular")}</option><option value="priceLow">{t("priceLow")}</option><option value="priceHigh">{t("priceHigh")}</option></select></label></div><div className="mb-7 flex flex-wrap gap-2">{categories.map(c=><button key={c} onClick={()=>setCategory(c)} className={`rounded-full px-5 py-2 text-sm font-bold ${category===c?"bg-[#002358] text-white":"bg-[#EAF1F8] text-[#002358] hover:bg-[#d8e5f1]"}`}>{c==="All"?t("all"):t(c.toLowerCase())}</button>)}</div><div className="mb-7 flex flex-wrap items-center gap-4 rounded-2xl border border-[#D7E1EC] p-4"><label className="flex min-w-[220px] flex-1 items-center gap-3 text-sm">{t("budget")}<input type="range" min="150000" max="800000" step="25000" value={maxPrice} onChange={e=>setMaxPrice(Number(e.target.value))} className="flex-1 accent-[#0D5DA7]"/></label><span className="text-sm font-bold text-[#002358]">{formatCurrency(maxPrice)}</span><button onClick={()=>{setCategory("All");setQuery("");setMaxPrice(800000);}} className="text-sm font-bold text-[#0D5DA7]">{t("clear")}</button></div><p className="mb-6 text-sm text-[#576277]">{visible.length} journeys</p>{visible.length?<div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">{visible.map(p=><TourCard key={p.slug} item={p} onCompare={toggleCompare} compared={compared.includes(p.slug)}/>)}</div>:<Notice>{t("noResults")}</Notice>}{compared.length>0&&<div className="sticky bottom-4 z-20 mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#002358] p-5 text-white shadow-xl"><span>{compared.length} / 3 · {t("compareLimit")}</span><a href="#comparison" className="rounded-full bg-white px-5 py-2 text-sm font-bold text-[#002358]">{t("compareNow")}</a></div>}{compared.length>0&&<div id="comparison" className="mt-12 overflow-x-auto"><SectionTitle title={t("compareNow")}/><table className="w-full min-w-[600px] text-left text-sm"><tbody>{["title","place","days","price","rating"].map(key=><tr key={key} className="border-b border-[#D7E1EC]"><th className="p-4 capitalize text-[#576277]">{key}</th>{compared.map(slug=>{const p=packages.find(x=>x.slug===slug)!;return <td key={slug} className="p-4 font-semibold text-[#002358]">{key==="price"?formatCurrency(p.price):key==="title"?p.title:key==="place"?p.place:key==="days"?`${p.days} ${t("days")}`:p.rating}</td>})}</tr>)}</tbody></table></div>}</section><CustomCTA/></Shell>;
}
export function CustomCTA(){const t=useCopy();return <section className="section-dark py-16"><div className="container flex flex-col items-start justify-between gap-7 md:flex-row md:items-center"><div><p className="mb-3 text-xs font-bold uppercase tracking-[.2em] text-[#B6AA4E]">SAFARNAMA · YOUR WAY</p><h2 className="max-w-2xl text-3xl md:text-4xl">{t("customTrip")}</h2></div><ButtonLink href="/plan-my-trip" light>{t("planner")}</ButtonLink></div></section>}

export function DestinationDetail(){const t=useCopy();const {language}=useLanguage();const params=useParams<{slug:string}>();const place=places.find(p=>p.slug===params.slug)||places[0];const placeName=localizedField(place,"name",language);const placeCountry=localizedField(place,"country",language);const placeTag=localizedField(place,"tag",language);const {formatCurrency}=useCurrency();const related=packages.filter(p=>p.place===place.name||p.place.includes(place.name.split(" ")[0])).slice(0,3);return <Shell><Hero title={placeName} subtitle={`${placeCountry} · ${placeTag}`} image={place.image}/><section className="container grid gap-10 py-14 lg:grid-cols-[1.5fr_.7fr]"><div><SectionTitle eyebrow={t("overview")} title={`${t("discover")} ${placeName}`} description={t("destinationDescription")}/><div className="grid gap-4 sm:grid-cols-3">{[[t("bestTime"),localizedField(place,"season",language)],[t("durationLabel"),`${place.days} ${t("days")}`],[t("location"),place.country]].map(x=><div key={x[0]} className="rounded-2xl bg-[#EAF1F8] p-5"><p className="text-xs text-[#576277]">{x[0]}</p><p className="mt-2 font-bold text-[#002358]">{x[1]}</p></div>)}</div><div className="mt-12"><SectionTitle title={t("attractions")}/><div className="grid gap-4 sm:grid-cols-2">{destinationAttractions[language].map((x,i)=><div key={x} className="flex items-center gap-3 rounded-xl border border-[#D7E1EC] p-4"><span className="grid h-9 w-9 place-items-center rounded-full bg-[#EAF1F8] text-[#0D5DA7]">0{i+1}</span><strong className="text-sm text-[#002358]">{x}</strong></div>)}</div></div><div className="mt-12"><SectionTitle title={t("tips")}/><p className="leading-8 text-[#576277]">{t("destinationTipText")}</p></div></div><aside className="h-fit rounded-3xl bg-[#002358] p-7 text-white lg:sticky lg:top-28"><p className="text-sm text-white/65">{t("from")}</p><p className="mt-1 text-3xl font-bold">{formatCurrency(place.price)}</p><p className="mb-6 text-xs text-white/65">{t("perPerson")}</p><DemoForm fields={[t("name"),t("phone"),t("month"),t("travellers")]} button={t("enquire")}/><p className="mt-5 text-xs text-white/60">{t("hours")}</p></aside></section><section className="section-tint py-14"><div className="container"><SectionTitle title={t("similar")}/><div className="grid gap-6 md:grid-cols-3">{(related.length?related:packages.slice(0,3)).map(p=><TourCard key={p.slug} item={p}/>)}</div></div></section><CustomCTA/></Shell>}

export function TourDetail(){const t=useCopy();const {language}=useLanguage();const params=useParams<{slug:string}>();const item=packages.find(p=>p.slug===params.slug)||packages[0];const itemTitle=localizedField(item,"title",language);const itemPlace=localizedField(item,"place",language);const {formatCurrency}=useCurrency();const [date,setDate]=useState("2027-03-15");const [adults,setAdults]=useState(2);const [children,setChildren]=useState(0);const [room,setRoom]=useState("Double sharing");const total=item.price*(adults+children*.7);const itinerary=tourItinerary[language];
return <Shell><Hero title={itemTitle} subtitle={`${item.days} ${t("days")} / ${item.nights} ${t("nights")} · ${itemPlace}`} image={item.image}/><section className="container grid gap-10 py-14 lg:grid-cols-[1.5fr_.7fr]"><div><div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-4">{[[t("durationLabel"),`${item.days} ${t("days")}`],[t("group"),`8–16 ${t("guests")}`],[t("rating"),`★ ${item.rating}/5`],[t("location"),itemPlace]].map(x=><div key={x[0]} className="rounded-xl bg-[#EAF1F8] p-4"><p className="text-xs text-[#576277]">{x[0]}</p><p className="mt-1 font-bold text-[#002358]">{x[1]}</p></div>)}</div><SectionTitle title={t("overview")} description={t("tourIntro")}/><div className="my-10"><SectionTitle title={t("highlights")}/><div className="grid gap-3 sm:grid-cols-2">{tourHighlights[language].map(x=><p key={x} className="flex items-center gap-3 rounded-xl border border-[#D7E1EC] p-4 text-sm"><Check size={17} className="text-[#6F8B3A]"/>{x}</p>)}</div></div><div className="my-10"><SectionTitle title={t("itinerary")}/><div className="space-y-3">{itinerary.slice(0,item.days).map((x,i)=><details key={x} className="group rounded-2xl border border-[#D7E1EC] bg-white p-5"><summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-bold text-[#002358]"><span>Day {i+1} · {x}</span><ChevronDown size={18} className="transition group-open:rotate-180"/></summary><p className="mt-4 text-sm leading-7 text-[#576277]">{t("tourDayText")}</p></details>)}</div></div><div className="grid gap-6 sm:grid-cols-2"><div><SectionTitle title={t("inclusions")}/>{tourInclusions[language].map(x=><p key={x} className="mb-2 flex gap-2 text-sm"><Check className="text-[#6F8B3A]" size={16}/>{x}</p>)}</div><div><SectionTitle title={t("exclusions")}/>{tourExclusions[language].map(x=><p key={x} className="mb-2 flex gap-2 text-sm"><X className="text-[#C0392B]" size={16}/>{x}</p>)}</div></div><div className="mt-10"><SectionTitle title={t("visaDocs")}/><p className="text-sm leading-7 text-[#576277]">{t("tourVisaText")}</p></div></div><aside className="h-fit rounded-3xl bg-[#002358] p-7 text-white lg:sticky lg:top-28"><p className="text-xs uppercase tracking-wider text-white/60">{t("from")}</p><p className="mt-1 text-3xl font-bold">{formatCurrency(item.price)}</p><p className="text-xs text-white/60">{t("perPerson")}</p><label className="mt-6 block text-sm">{t("departure")}<input type="date" value={date} onChange={e=>setDate(e.target.value)} className="form-control mt-2 !border-white/20"/></label><div className="mt-4 grid grid-cols-2 gap-3"><label className="text-sm">{t("adults")}<input type="number" min="1" max="12" value={adults} onChange={e=>setAdults(Math.max(1,Number(e.target.value)))} className="form-control mt-2"/></label><label className="text-sm">{t("children")}<input type="number" min="0" max="8" value={children} onChange={e=>setChildren(Math.max(0,Number(e.target.value)))} className="form-control mt-2"/></label></div><label className="mt-4 block text-sm">{t("room")}<select value={room} onChange={e=>setRoom(e.target.value)} className="form-control mt-2"><option>{t("roomDouble")}</option><option>{t("roomSingle")}</option><option>{t("roomTriple")}</option></select></label><div className="my-6 border-t border-white/20 pt-5"><div className="flex justify-between text-sm text-white/70"><span>{t("total")}</span><strong className="text-xl text-white">{formatCurrency(total)}</strong></div></div><ButtonLink href={`/book/${item.slug}`} light>{t("book")}</ButtonLink><Link href="/contact" className="mt-4 block text-center text-sm text-white/75 underline">{t("enquire")}</Link><p className="mt-5 text-xs text-white/55">{t("disclaimer")}</p></aside></section><CustomCTA/></Shell>}

export function GuidesPage(){const t=useCopy();const {language}=useLanguage();const [filter,setFilter]=useState("All");return <Shell><PageIntro title={t("guides")} subtitle={t("guidesIntro")} image="photo-1470770841072-f978cf4d019e"/><section className="container py-14"><SectionTitle title={t("guidesMeet")} description={t("guidesDescription")}/><div className="mb-8 flex flex-wrap gap-2">{[["All",t("allItems")],["English","English"],["Urdu","اردو"],["Arabic","العربية"],["Adventure",t("adventure")],["Culture",t("culture")]].map(([value,label])=><button key={value} onClick={()=>setFilter(value)} className={`rounded-full px-4 py-2 text-sm ${filter===value?"bg-[#002358] text-white":"bg-[#EAF1F8] text-[#002358]"}`}>{label}</button>)}</div><div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{guides.filter(g=>filter==="All"||g.languages.includes(filter)||g.role.toLowerCase().includes(filter.toLowerCase())).map((g,i)=><article key={g.name} className="travel-card" data-reveal><img src={photo(g.image,700)} alt={g.name} className="aspect-[4/3] w-full object-cover"/><div className="p-5"><div className="flex items-center justify-between"><p className="text-xs font-bold uppercase tracking-wider text-[#578398]">{localizedField(g,"role",language)}</p><span className="flex items-center gap-1 text-sm text-[#B6AA4E]"><Star size={14} fill="currentColor"/>{g.rating}</span></div><h3 className="mt-2 text-xl text-[#002358]">{g.name}</h3><p className="mt-2 text-sm text-[#576277]">{g.languages}</p><p className="mt-3 text-xs text-[#576277]">{g.years} {t("experience")}</p><Link href={`/guides/${i+1}`} className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[#0D5DA7]">{t("viewDetails")} <ArrowUpRight size={16}/></Link></div></article>)}</div></section><section className="section-tint py-14"><div className="container grid gap-10 md:grid-cols-2 md:items-center"><div><SectionTitle title={t("becomeGuide")} description={t("guideApplicationText")}/><ButtonLink href="/contact">{t("applyGuide")}</ButtonLink></div><DemoForm fields={[t("name"),t("email"),t("phone"),t("specialties")]} button={t("applyGuide")}/></div></section></Shell>}
export function GuideDetail(){const t=useCopy();const {language}=useLanguage();const params=useParams<{slug:string}>();const idx=Math.max(0,(Number(params.slug)||1)-1)%guides.length;const g=guides[idx];const role=localizedField(g,"role",language);return <Shell><Hero title={g.name} subtitle={role} image={g.image}/><section className="container grid gap-10 py-14 md:grid-cols-[.7fr_1.3fr]"><img src={photo(g.image,900)} alt={g.name} className="aspect-[4/5] w-full rounded-3xl object-cover"/><div><SectionTitle eyebrow={t("credentialsLabel")} title={g.name} description={t("guideBiography")}/><div className="grid grid-cols-2 gap-4"><div className="rounded-xl bg-[#EAF1F8] p-4"><p className="text-xs text-[#576277]">{t("experience")}</p><strong className="text-xl text-[#002358]">{g.years} {t("years")}</strong></div><div className="rounded-xl bg-[#EAF1F8] p-4"><p className="text-xs text-[#576277]">{t("rating")}</p><strong className="text-xl text-[#002358]">★ {g.rating}/5</strong></div></div><p className="mt-6 text-sm text-[#576277]">{t("languages")}: {g.languages}</p><div className="mt-8"><ButtonLink href="/contact">{t("guideRequest")}</ButtonLink></div></div></section></Shell>}

export function BlogPage(){const t=useCopy();const {language}=useLanguage();const [category,setCategory]=useState("All");const [query,setQuery]=useState("");const cats=["All",...Array.from(new Set(articles.map(a=>localizedField(a,"category",language))))];const filtered=articles.filter(a=>(category==="All"||localizedField(a,"category",language)===category)&&localizedField(a,"title",language).toLowerCase().includes(query.toLowerCase()));return <Shell><PageIntro title={t("blog")} subtitle={t("blogIntro")} image="photo-1470770841072-f978cf4d019e"/><section className="container py-14"><div className="grid gap-4 md:grid-cols-[1fr_auto]"><label className="flex items-center gap-3 rounded-xl border border-[#D7E1EC] px-4"><Search size={18}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder={t("searchFaq")} className="h-12 w-full outline-none"/></label><div className="flex flex-wrap gap-2">{cats.map(c=><button key={c} onClick={()=>setCategory(c)} className={`rounded-full px-4 py-2 text-xs font-bold ${category===c?"bg-[#002358] text-white":"bg-[#EAF1F8] text-[#002358]"}`}>{c}</button>)}</div></div><div className="mt-9 grid gap-6 md:grid-cols-2 lg:grid-cols-3">{filtered.map(a=><ImageCard key={a.slug} image={a.image} title={localizedField(a,"title",language)} meta={`${localizedField(a,"category",language)} · ${a.date} · ${a.read} ${t("minutes")}`} href={`/blog/${a.slug}`} badge={a===articles[0]?t("featured"):undefined}/>)}</div></section></Shell>}
export function BlogDetail(){const t=useCopy();const {language}=useLanguage();const params=useParams<{slug:string}>();const a=articles.find(x=>x.slug===params.slug)||articles[0];const articleTitle=localizedField(a,"title",language);const articleCategory=localizedField(a,"category",language);const articleExcerpt=localizedField(a,"excerpt",language);return <Shell><Hero title={articleTitle} subtitle={`${articleCategory} · ${a.date} · ${a.read} ${t("minutes")}`} image={a.image}/><article className="container max-w-4xl py-14"><p className="text-xl leading-9 text-[#576277]">{articleExcerpt}</p><div className="my-9 flex flex-wrap gap-4 text-sm"><button onClick={()=>navigator.clipboard?.writeText(window.location.href)} className="rounded-full border border-[#D7E1EC] px-4 py-2">{t("share")}</button><Link href="/blog" className="rounded-full border border-[#D7E1EC] px-4 py-2">{t("allPosts")}</Link></div>{blogHeadings[language].map((heading,i)=><section key={heading} className="my-10"><h2 className="mb-4 text-2xl text-[#002358]">{heading}</h2><p className="leading-8 text-[#576277]">{t("blogParagraph1")} {t("blogParagraph2")}</p>{i===0&&<img src={photo(a.image,1200)} alt={a.title} className="my-7 aspect-[16/8] w-full rounded-2xl object-cover"/>}</section>)}<DemoForm fields={[t("name"),t("email"),t("message")]} button={t("leaveComment")}/></article></Shell>}

export function AboutPage(){const t=useCopy();const {language}=useLanguage();return <Shell><PageIntro title={t("about")} subtitle={t("aboutIntro")} image="photo-1464822759023-fed622ff2c3b"/><section className="container grid gap-12 py-16 md:grid-cols-2 md:items-center"><img src={photo("photo-1470770841072-f978cf4d019e",1200)} alt="Mountain landscape" className="aspect-[4/3] w-full rounded-3xl object-cover"/><div><SectionTitle eyebrow="SAFARNAMA TOURS" title={t("story")} description={t("aboutStoryText")}/><p className="border-l-4 border-[#B6AA4E] pl-5 text-xl font-semibold italic text-[#002358]">“{t("aboutQuote")}”</p></div></section><section className="section-tint py-16"><div className="container"><SectionTitle title={`${t("mission")}, ${t("vision")} & ${t("values")}`} center/><div className="grid gap-5 md:grid-cols-3">{[[t("mission"),t("missionText")],[t("vision"),t("visionText")],[t("values"),t("valuesText")]].map(([h,d])=><div key={h} className="rounded-2xl bg-white p-7 shadow-sm"><h3 className="text-xl text-[#002358]">{h}</h3><p className="mt-4 text-sm leading-7 text-[#576277]">{d}</p></div>)}</div></div></section><section className="container py-16"><SectionTitle title={t("milestones")}/><div className="grid gap-5 md:grid-cols-4">{milestones[language].map(([y,d])=><div key={y} className="border-l-2 border-[#B6AA4E] pl-5"><p className="text-2xl font-bold text-[#0D5DA7]">{y}</p><p className="mt-2 text-sm text-[#576277]">{d}</p></div>)}</div></section><CustomCTA/></Shell>}
export function ContactPage(){const t=useCopy();return <Shell><PageIntro title={t("contact")} subtitle={t("contactIntro")} image="photo-1516321318423-f06f85e504b3"/><section className="container grid gap-12 py-14 lg:grid-cols-[1.1fr_.9fr]"><div><SectionTitle title={t("contactUs")} description={t("contactFormNote")}/><DemoForm fields={[t("name"),t("email"),t("phone"),t("destination"),t("message")]} button={t("send")}/></div><div className="space-y-4"><SectionTitle title={t("office")}/>{[[t("headOffice"),"Office 12, 2nd Floor, Business Plaza, Blue Area, Islamabad"],[t("lahore"),"Gulberg III, Lahore"],[t("karachi"),"Clifton Block 5, Karachi"]].map(([h,d])=><div key={h} className="rounded-2xl border border-[#D7E1EC] p-5"><h3 className="text-lg text-[#002358]">{h}</h3><p className="mt-2 text-sm leading-7 text-[#576277]">{d}</p><a className="mt-3 inline-flex items-center gap-2 text-sm font-bold text-[#0D5DA7]" target="_blank" rel="noreferrer" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(d)}`}><MapPin size={15}/> Google Maps</a></div>)}<div className="rounded-2xl bg-[#002358] p-6 text-white"><p className="font-bold">+92 300 1234567</p><p className="mt-2 text-sm text-white/70">info@safarnamatours.pk</p><p className="mt-2 text-sm text-white/70">{t("hours")}</p><a href="https://wa.me/923001234567" target="_blank" rel="noreferrer" className="mt-5 inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-bold text-[#002358]"><MessageCircle size={16}/>{t("whatsapp")}</a></div></div></section></Shell>}

export function PlannerPage() {
  const t = useCopy();

  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [reference, setReference] = useState("");

  const [destination, setDestination] = useState("Northern Pakistan");
  const [travelMonth, setTravelMonth] = useState("");
  const [tripLength, setTripLength] = useState(7);
  const [flexibleDates, setFlexibleDates] = useState(false);

  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);

  const [budget, setBudget] = useState(t("budgetRange1"));
  const [hotelCategory, setHotelCategory] = useState(t("star3"));
  const [interests, setInterests] = useState(t("natureInterest"));
  const [halalMeals, setHalalMeals] = useState(false);
  const [specialRequests, setSpecialRequests] = useState("");

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [contactMethod, setContactMethod] = useState("Email");

  const steps = [
    t("tripDetails"),
    t("travellers"),
    t("preferences"),
    t("contact"),
    t("confirmation"),
  ];

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    if (step < 3) {
      setStep((current) => current + 1);
      return;
    }

    if (isSubmitting) return;

    setIsSubmitting(true);

    try {
      const response = await apiRequest<{ id: string }>("/plan-my-trip", {
        method: "POST",
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          destination,
          startDate: travelMonth ? `${travelMonth}-01` : undefined,
          travellerCount: adults + children,
          currency: "PKR",
          preferences: {
            travelMonth,
            tripLengthDays: tripLength,
            flexibleDates,
            adults,
            children,
            infants: 0,
            budgetRange: budget,
            hotelCategory,
            interests,
            halalMeals,
            preferredContactMethod: contactMethod,
          },
          message: specialRequests.trim() || undefined,
          source: "plan-my-trip",
        }),
      });

      if (!response?.id) {
        throw new Error("The server did not return a request reference.");
      }

      setReference(response.id);
      setDone(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to submit your trip request. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Shell>
      <PageIntro
        title={t("planner")}
        subtitle={t("plannerIntro")}
        image="photo-1470770841072-f978cf4d019e"
      />

      <section className="container max-w-4xl py-14">
        <div className="mb-9 grid grid-cols-5 gap-2">
          {steps.map((s, i) => (
            <div key={s} className="text-center">
              <div
                className={`mx-auto grid h-9 w-9 place-items-center rounded-full text-sm font-bold ${
                  i <= step
                    ? "bg-[#002358] text-white"
                    : "bg-[#EAF1F8] text-[#576277]"
                }`}
              >
                {i < step ? <Check size={16} /> : i + 1}
              </div>
              <p className="mt-2 hidden text-[11px] text-[#576277] sm:block">
                {s}
              </p>
            </div>
          ))}
        </div>

        {done ? (
          <div className="rounded-3xl bg-[#EAF1F8] p-9 text-center">
            <Check size={42} className="mx-auto text-[#6F8B3A]" />

            <h2 className="mt-5 text-3xl text-[#002358]">
              {t("confirmation")}
            </h2>

            <p className="mt-3 break-all text-sm text-[#576277]">
              Request ID: {reference}
            </p>

            <p className="mt-3 text-sm text-[#576277]">
              Your trip plan request has been received successfully.
              Our travel team will contact you shortly.
            </p>

            <ButtonLink href="/">
              {t("backHome")}
            </ButtonLink>
          </div>
        ) : (
          <form
            onSubmit={submit}
            className="rounded-3xl border border-[#D7E1EC] p-6 shadow-sm sm:p-9"
          >
            <p className="text-xs font-bold uppercase tracking-[.2em] text-[#578398]">
              {t("step")} {step + 1} / 5
            </p>

            <h2 className="mb-7 mt-2 text-2xl text-[#002358]">
              {steps[step]}
            </h2>

            {step === 0 && (
              <div className="grid gap-5 sm:grid-cols-2">
                <label className="text-sm font-semibold">
                  {t("destination")}
                  <select
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    className="form-control mt-2"
                  >
                    <option value="Northern Pakistan">
                      {t("northPakistan")}
                    </option>
                    {places.map((p) => (
                      <option key={p.slug} value={p.name}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="text-sm font-semibold">
                  {t("month")}
                  <input
                    type="month"
                    required
                    value={travelMonth}
                    onChange={(e) => setTravelMonth(e.target.value)}
                    className="form-control mt-2"
                  />
                </label>

                <label className="text-sm font-semibold">
                  {t("tripLength")}
                  <input
                    type="number"
                    min="2"
                    max="45"
                    required
                    value={tripLength}
                    onChange={(e) => setTripLength(Number(e.target.value))}
                    className="form-control mt-2"
                  />
                </label>

                <label className="mt-7 flex items-center gap-3 text-sm">
                  <input
                    type="checkbox"
                    checked={flexibleDates}
                    onChange={(e) => setFlexibleDates(e.target.checked)}
                    className="h-4 w-4 accent-[#0D5DA7]"
                  />
                  {t("flexible")}
                </label>
              </div>
            )}

            {step === 1 && (
              <div className="grid gap-5 sm:grid-cols-3">
                {[
                  [t("adults"), adults, setAdults],
                  [t("children"), children, setChildren],
                ].map(([label, value, setter]) => (
                  <label
                    key={String(label)}
                    className="text-sm font-semibold"
                  >
                    {String(label)}
                    <input
                      type="number"
                      min={String(label) === t("adults") ? 1 : 0}
                      max="15"
                      value={Number(value)}
                      onChange={(e) =>
                        (setter as (n: number) => void)(
                          Number(e.target.value),
                        )
                      }
                      className="form-control mt-2"
                    />
                  </label>
                ))}

                <label className="text-sm font-semibold">
                  {t("infants")}
                  <input
                    type="number"
                    value={0}
                    disabled
                    className="form-control mt-2"
                  />
                </label>
              </div>
            )}

            {step === 2 && (
              <div className="grid gap-5 sm:grid-cols-2">
                <label className="text-sm font-semibold">
                  {t("budget")}
                  <select
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                    className="form-control mt-2"
                  >
                    <option>{t("budgetRange1")}</option>
                    <option>{t("budgetRange2")}</option>
                    <option>{t("budgetRange3")}</option>
                  </select>
                </label>

                <label className="text-sm font-semibold">
                  {t("hotelCategory")}
                  <select
                    value={hotelCategory}
                    onChange={(e) => setHotelCategory(e.target.value)}
                    className="form-control mt-2"
                  >
                    <option>{t("star3")}</option>
                    <option>{t("star4")}</option>
                    <option>{t("star5")}</option>
                    <option>{t("flexibleHotel")}</option>
                  </select>
                </label>

                <label className="text-sm font-semibold">
                  {t("interests")}
                  <select
                    value={interests}
                    onChange={(e) => setInterests(e.target.value)}
                    className="form-control mt-2"
                  >
                    <option>{t("natureInterest")}</option>
                    <option>{t("cultureInterest")}</option>
                    <option>{t("familyInterest")}</option>
                    <option>{t("honeymoon")}</option>
                  </select>
                </label>

                <label className="flex items-center gap-3 text-sm">
                  <input
                    type="checkbox"
                    checked={halalMeals}
                    onChange={(e) => setHalalMeals(e.target.checked)}
                    className="accent-[#0D5DA7]"
                  />
                  {t("halal")}
                </label>

                <label className="text-sm font-semibold sm:col-span-2">
                  {t("special")}
                  <textarea
                    rows={3}
                    value={specialRequests}
                    onChange={(e) => setSpecialRequests(e.target.value)}
                    className="form-control mt-2"
                  />
                </label>
              </div>
            )}

            {step === 3 && (
              <div className="grid gap-5 sm:grid-cols-2">
                <label className="text-sm font-semibold">
                  {t("name")}
                  <input
                    required
                    minLength={2}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="form-control mt-2"
                  />
                </label>

                <label className="text-sm font-semibold">
                  {t("phone")}
                  <input
                    required
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="form-control mt-2"
                  />
                </label>

                <label className="text-sm font-semibold">
                  {t("email")}
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="form-control mt-2"
                  />
                </label>

                <label className="text-sm font-semibold">
                  {t("contactMethod")}
                  <select
                    value={contactMethod}
                    onChange={(e) => setContactMethod(e.target.value)}
                    className="form-control mt-2"
                  >
                    <option value="Email">{t("emailMethod")}</option>
                    <option value="WhatsApp">{t("whatsappMethod")}</option>
                    <option value="Phone">{t("phoneMethod")}</option>
                  </select>
                </label>
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
              >
                {error}
              </div>
            )}

            <div className="mt-9 flex items-center justify-between">
              <button
                type="button"
                disabled={step === 0 || isSubmitting}
                onClick={() => {
                  setError("");
                  setStep((current) => current - 1);
                }}
                className="rounded-full border border-[#D7E1EC] px-6 py-3 text-sm font-bold disabled:opacity-40"
              >
                {t("back")}
              </button>

              <button
                type="submit"
                disabled={isSubmitting}
                className="primary-pill !bg-[#002358] !text-white disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting
                  ? "Submitting..."
                  : step === 3
                    ? t("finish")
                    : t("next")}
                {!isSubmitting && <ArrowRight size={16} />}
              </button>
            </div>
          </form>
        )}
      </section>
    </Shell>
  );
}
export function BookingPage(){const t=useCopy();const {language}=useLanguage();const params=useParams<{package:string}>();const item=packages.find(p=>p.slug===params.package)||packages[0];const itemTitle=localizedField(item,"title",language);const itemPlace=localizedField(item,"place",language);const {formatCurrency}=useCurrency();const [step,setStep]=useState(0);const [payment,setPayment]=useState("card");const [method,setMethod]=useState("full");const [done,setDone]=useState(false);const [adults,setAdults]=useState(2);const [children,setChildren]=useState(0);const [departure,setDeparture]=useState("2027-03-15");const [coupon,setCoupon]=useState("");const [discount,setDiscount]=useState(0);const steps=[t("tripDetails"),t("travellerInfo"),t("addons"),t("review"),t("payment")];const total=item.price*(adults+children*.7);const due=method==="advance"?total*.3:total*(method==="instalments"?.4:1);function submit(e:FormEvent){e.preventDefault();if(step<4)setStep(step+1);else setDone(true);}return <Shell><PageIntro title={`${t("booking")}: ${itemTitle}`} subtitle={`${item.days} ${t("days")} / ${item.nights} ${t("nights")}`} image={item.image}/><section className="container max-w-5xl py-14">{done?<div className="rounded-3xl bg-[#EAF1F8] p-8 text-center"><div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-[#6F8B3A] text-white"><Check size={30}/></div><h2 className="mt-6 text-3xl text-[#002358]">{t("bookingConfirmed")}</h2><p className="mt-3 text-[#576277]">{t("bookingId")}: SAF-{Math.floor(100000+Math.random()*899999)}</p><p className="mt-2 text-sm text-[#576277]">{t("bookingSaved")}</p><div className="mx-auto mt-8 max-w-md rounded-2xl bg-white p-6 text-left"><div className="flex justify-between"><span>{itemTitle}</span><strong>{formatCurrency(total)}</strong></div><div className="mt-3 flex justify-between text-sm text-[#576277]"><span>{t("amountDue")}</span><strong>{formatCurrency(due)}</strong></div><button onClick={()=>window.print()} className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#002358] px-5 py-3 text-sm font-bold text-white"><Download size={16}/>{t("invoice")}</button></div><p className="mt-7"><ButtonLink href="/account">{t("account")}</ButtonLink></p></div>:<div className="grid gap-8 lg:grid-cols-[1fr_330px]"><div><div className="mb-8 grid grid-cols-5 gap-2">{steps.map((s,i)=><div key={s} className="text-center"><div className={`mx-auto grid h-9 w-9 place-items-center rounded-full text-sm font-bold ${i<=step?"bg-[#002358] text-white":"bg-[#EAF1F8] text-[#576277]"}`}>{i<step?<Check size={16}/>:i+1}</div><p className="mt-2 hidden text-[11px] text-[#576277] sm:block">{s}</p></div>)}</div><form onSubmit={submit} className="rounded-3xl border border-[#D7E1EC] p-6 sm:p-8"><p className="text-xs font-bold uppercase tracking-wider text-[#578398]">{t("step")} {step+1} / 5</p><h2 className="mb-7 mt-2 text-2xl text-[#002358]">{steps[step]}</h2>{step===0&&<div className="grid gap-5 sm:grid-cols-2"><label className="text-sm font-semibold">{t("departure")}<input type="date" required value={departure} onChange={e=>setDeparture(e.target.value)} className="form-control mt-2"/></label><label className="text-sm font-semibold">{t("room")}<select className="form-control mt-2"><option>{t("roomDouble")}</option><option>{t("roomSingle")}</option><option>{t("roomTriple")}</option></select></label><label className="text-sm font-semibold">{t("adults")}<input type="number" min="1" value={adults} onChange={e=>setAdults(Math.max(1,Number(e.target.value)))} className="form-control mt-2"/></label><label className="text-sm font-semibold">{t("children")}<input type="number" min="0" value={children} onChange={e=>setChildren(Math.max(0,Number(e.target.value)))} className="form-control mt-2"/></label></div>}{step===1&&<div className="grid gap-5 sm:grid-cols-2">{[t("passportName"),t("dateBirth"),t("gender"),t("passport"),t("expiry"),t("cnic"),t("phone"),t("email")].map((x,i)=><label key={x} className="text-sm font-semibold">{x}<input required={i<5||i===6||i===7} type={x===t("email")?"email":x===t("dateBirth")||x===t("expiry")?"date":"text"} className="form-control mt-2"/></label>)}</div>}{step===2&&<div className="space-y-4">{[[t("addVisa"),"visa"],[t("insurance"),"insurance"],[t("pickup"),"pickup"],[t("upgrade"),"upgrade"]].map(([x,id])=><label key={id} className="flex items-center justify-between rounded-xl border border-[#D7E1EC] p-4 text-sm"><span>{x}</span><input type="checkbox" className="h-5 w-5 accent-[#0D5DA7]"/></label>)}</div>}{step===3&&<div><label className="block text-sm font-semibold">{t("coupon")}<div className="mt-2 flex gap-2"><input value={coupon} onChange={e=>setCoupon(e.target.value)} className="form-control" placeholder="SAFAR10"/><button type="button" onClick={()=>setDiscount(coupon.trim().toUpperCase()==="SAFAR10"?10:0)} className="rounded-xl bg-[#002358] px-5 text-sm font-bold text-white">{t("apply")}</button></div></label><div className="mt-6 rounded-2xl bg-[#EAF1F8] p-5"><div className="flex justify-between text-sm"><span>{itemTitle}</span><strong>{formatCurrency(total)}</strong></div><div className="mt-3 flex justify-between text-sm"><span>{t("coupon")}</span><strong>{discount?`−${discount}%`:"—"}</strong></div><div className="mt-4 flex justify-between border-t border-[#D7E1EC] pt-4 text-lg font-bold text-[#002358]"><span>{t("total")}</span><span>{formatCurrency(total*(1-discount/100))}</span></div></div><label className="mt-5 flex gap-3 text-sm"><input required type="checkbox" className="accent-[#0D5DA7]"/>{t("termsAccept")}</label></div>}{step===4&&<div className="space-y-5"><div className="grid gap-3 sm:grid-cols-3">{[["full",t("payFull")],["advance",t("payAdvance")],["instalments",t("instalmentPlan")]].map(([id,label])=><label key={id} className={`rounded-xl border p-4 text-sm font-bold ${method===id?"border-[#0D5DA7] bg-[#EAF1F8]":"border-[#D7E1EC]"}`}><input type="radio" name="method" checked={method===id} onChange={()=>setMethod(id)} className="mr-2 accent-[#0D5DA7]"/>{label}</label>)}</div><div className="grid gap-3 sm:grid-cols-2">{[["card",t("card")],["jazzcash",t("jazzcash")],["easypaisa",t("easypaisa")],["bank",t("bank")],["office",t("officePay")]].map(([id,label])=><label key={id} className={`rounded-xl border p-4 text-sm ${payment===id?"border-[#0D5DA7] bg-[#EAF1F8]":"border-[#D7E1EC]"}`}><input type="radio" name="payment" checked={payment===id} onChange={()=>setPayment(id)} className="mr-2 accent-[#0D5DA7]"/>{label}</label>)}</div>{payment==="bank"&&<label className="block text-sm">{t("uploadReceipt")}<input type="file" accept="image/*,.pdf" className="form-control mt-2"/></label>}</div>}<div className="mt-9 flex justify-between"><button type="button" disabled={step===0} onClick={()=>setStep(step-1)} className="rounded-full border border-[#D7E1EC] px-6 py-3 text-sm font-bold disabled:opacity-40">{t("back")}</button><button type="submit" className="primary-pill !bg-[#002358] !text-white">{step===4?t("confirmBooking"):t("next")} <ArrowRight size={16}/></button></div></form></div><aside className="h-fit rounded-3xl bg-[#002358] p-6 text-white lg:sticky lg:top-28"><img src={photo(item.image,700)} alt={itemTitle} className="aspect-[16/10] w-full rounded-xl object-cover"/><h3 className="mt-5 text-xl">{itemTitle}</h3><p className="mt-2 text-sm text-white/60">{item.days} {t("days")} · {itemPlace}</p><div className="mt-6 space-y-3 border-t border-white/15 pt-5 text-sm"><div className="flex justify-between"><span>{t("travellers")}</span><strong>{adults+children}</strong></div><div className="flex justify-between"><span>{t("total")}</span><strong>{formatCurrency(total*(1-discount/100))}</strong></div><div className="flex justify-between text-base"><span>{t("amountDue")}</span><strong>{formatCurrency(due*(1-discount/100))}</strong></div></div></aside></div>}</section></Shell>}

export function ConfirmationPage(){const t=useCopy();const params=useParams<{id:string}>();return <Shell><section className="container grid min-h-[70vh] place-items-center py-24 text-center"><div className="max-w-2xl"><div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-[#6F8B3A] text-white"><Check size={38}/></div><p className="mt-7 text-xs font-bold uppercase tracking-[.2em] text-[#578398]">SAFARNAMA TOURS</p><h1 className="mt-3 text-4xl text-[#002358]">{t("bookingConfirmed")}</h1><p className="mt-4 text-[#576277]">{t("bookingId")}: {params.id||"SAF-2026-1048"}</p><p className="mt-4 leading-8 text-[#576277]">Your booking summary and next steps will be shared with you by the travel team after confirmation of payment and documents.</p><div className="mt-8 flex flex-wrap justify-center gap-3"><button onClick={()=>window.print()} className="rounded-full bg-[#002358] px-6 py-3 text-sm font-bold text-white">{t("invoice")}</button><ButtonLink href="/account">{t("account")}</ButtonLink></div></div></section></Shell>}

export function GalleryPage(){const t=useCopy();const {language}=useLanguage();const [filter,setFilter]=useState("All");const [active,setActive]=useState<string|null>(null);const gallery=[...places.map(p=>({name:localizedField(p,"name",language),image:p.image,group:localizedField(p,"country",language)})),{name:t("alpineSunrise"),image:"photo-1531366936337-7c912a4589a7",group:"Switzerland"},{name:t("islandCalm"),image:"photo-1514282401047-d79a71a590e8",group:"Maldives"},{name:t("oldCity"),image:"photo-1524231757912-21f4fe3a7200",group:"Türkiye"},{name:t("desertSkyline"),image:"photo-1512453979798-5ea266f8880c",group:"UAE"}];const groups=["All",...Array.from(new Set(gallery.map(g=>g.group)))];return <Shell><PageIntro title={t("gallery")} subtitle={t("galleryIntro")} image="photo-1531366936337-7c912a4589a7"/><section className="container py-14"><div className="mb-8 flex flex-wrap gap-2">{groups.map(g=><button key={g} onClick={()=>setFilter(g)} className={`rounded-full px-4 py-2 text-sm ${filter===g?"bg-[#002358] text-white":"bg-[#EAF1F8] text-[#002358]"}`}>{g}</button>)}</div><div className="columns-1 gap-5 sm:columns-2 lg:columns-3">{gallery.filter(g=>filter==="All"||g.group===filter).map(g=><button key={g.name} onClick={()=>setActive(g.image)} className="mb-5 block w-full break-inside-avoid overflow-hidden rounded-2xl text-left"><img src={photo(g.image,900)} alt={g.name} loading="lazy" className="w-full transition duration-700 hover:scale-105"/><span className="block bg-[#EAF1F8] p-3 text-sm font-bold text-[#002358]">{g.name}</span></button>)}</div></section>{active&&<div role="dialog" aria-modal="true" className="fixed inset-0 z-[70] grid place-items-center bg-[#00152f]/95 p-5" onClick={()=>setActive(null)}><button aria-label="Close" className="absolute right-6 top-6 text-white"><X size={30}/></button><img src={photo(active,1800)} alt="Travel gallery" className="max-h-[85vh] max-w-full rounded-xl object-contain"/></div>}</Shell>}
export function ReviewsPage(){const t=useCopy();const {language}=useLanguage();const [rating,setRating]=useState("All");const reviews=sampleReviews[language];return <Shell><PageIntro title={t("reviews")} subtitle={t("reviewsIntro")} image="photo-1529156069898-49953e39b3ac"/><section className="container py-14"><div className="mb-10 rounded-3xl bg-[#002358] p-8 text-white"><p className="text-sm text-white/65">{t("average")}</p><p className="mt-2 text-5xl font-bold">4.9 <span className="text-2xl text-[#B6AA4E]">★★★★★</span></p><p className="mt-2 text-sm text-white/60">Illustrative sample reviews for the frontend demo</p></div><div className="mb-7 flex flex-wrap gap-2">{["All","5","4"].map(x=><button key={x} onClick={()=>setRating(x)} className={`rounded-full px-4 py-2 text-sm ${rating===x?"bg-[#002358] text-white":"bg-[#EAF1F8] text-[#002358]"}`}>{x==="All"?t("all"):x+" ★"}</button>)}</div><div className="grid gap-5 md:grid-cols-2">{reviews.filter(r=>rating==="All"||String(r.rating)===rating).map(r=><article key={r.name} className="rounded-2xl border border-[#D7E1EC] p-6"><p className="text-[#B6AA4E]">{"★".repeat(r.rating)}</p><p className="mt-4 text-lg leading-8 text-[#002358]">“{r.quote}”</p><p className="mt-5 text-sm font-bold text-[#002358]">{r.name}</p><p className="text-xs text-[#576277]">{r.place}</p></article>)}</div><div className="mt-12"><SectionTitle title={t("writeReview")}/><DemoForm fields={[t("name"),t("email"),t("destination"),t("message")]} button={t("sendReview")}/></div></section></Shell>}
export function FAQPage(){const t=useCopy();const {language}=useLanguage();const [query,setQuery]=useState("");const [open,setOpen]=useState(0);const filtered=faqItems[language].filter(x=>`${x[0]} ${x[1]}`.toLowerCase().includes(query.toLowerCase()));return <Shell><PageIntro title={t("faqs")} subtitle={t("faqIntro")} image="photo-1470770841072-f978cf4d019e"/><section className="container max-w-4xl py-14"><label className="mb-8 flex items-center gap-3 rounded-xl border border-[#D7E1EC] px-4"><Search size={18}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder={t("searchFaq")} className="h-12 w-full outline-none"/></label><div className="space-y-3">{filtered.map(([q,a],i)=><details key={q} open={open===i} onClick={e=>{e.preventDefault();setOpen(open===i?-1:i);}} className="group rounded-2xl border border-[#D7E1EC] p-5"><summary className="flex cursor-pointer list-none items-center justify-between gap-5 font-bold text-[#002358]"><span>{q}</span><Plus size={18} className="shrink-0 transition group-open:rotate-45"/></summary><p className="mt-4 text-sm leading-8 text-[#576277]">{a}</p></details>)}</div></section></Shell>}
export function VisaPage(){const t=useCopy();const {language}=useLanguage();return <Shell><PageIntro title={t("visaTitle")} subtitle={t("visaIntro")} image="photo-1524231757912-21f4fe3a7200"/><section className="container py-14"><Notice>{t("disclaimer")}</Notice><div className="mt-8 grid gap-5 md:grid-cols-2">{countryInfo.map(c=><article key={c.country} className="travel-card flex flex-col sm:flex-row"><img src={photo(c.image,500)} alt={c.country} className="aspect-[16/9] w-full object-cover sm:aspect-auto sm:w-40"/><div className="flex-1 p-5"><h3 className="text-xl text-[#002358]">{localizedField(c,"country",language)}</h3><p className="mt-3 text-sm"><strong>{t("visaType")}:</strong> {localizedField(c,"visa",language)}</p><p className="mt-2 text-sm text-[#576277]"><strong>{t("processing")}:</strong> {localizedField(c,"processing",language)}</p><p className="mt-2 text-sm text-[#576277]"><strong>{t("fee")}:</strong> {localizedField(c,"fee",language)}</p></div></article>)}</div><div className="mt-12 grid gap-8 rounded-3xl bg-[#EAF1F8] p-7 md:grid-cols-2 md:p-10"><div><SectionTitle title={t("requestVisa")} description="Tell us your destination and intended travel date. Our team can help you understand the document checklist."/></div><DemoForm fields={[t("name"),t("email"),t("phone"),t("destination")]} button={t("requestVisa")}/></div></section></Shell>}

export function AuthPage({mode}:{mode:"login"|"register"|"reset"}){const t=useCopy();const title=mode==="login"?t("login"):mode==="register"?t("register"):t("reset");const [sent,setSent]=useState(false);return <Shell><section className="grid min-h-[82vh] lg:grid-cols-2"><div className="relative hidden min-h-[650px] lg:block"><img src={photo("photo-1470770841072-f978cf4d019e",1200)} alt="Mountain lake" className="absolute inset-0 h-full w-full object-cover"/><div className="hero-overlay absolute inset-0"/><div className="absolute bottom-16 left-12 right-12 text-white"><p className="text-xs font-bold uppercase tracking-[.25em] text-[#D8D18D]">SAFARNAMA TOURS</p><h2 className="mt-4 text-4xl">{t("authWelcome")}</h2></div></div><div className="flex items-center justify-center px-6 pb-16 pt-32"><div className="w-full max-w-md"><p className="text-xs font-bold uppercase tracking-[.2em] text-[#578398]">SAFARNAMA ACCOUNT</p><h1 className="mt-3 text-4xl text-[#002358]">{title}</h1><p className="mt-3 text-sm text-[#576277]">{t("demoAuth")}</p>{sent?<div className="mt-8"><Notice>{t("success")}</Notice></div>:<form onSubmit={e=>{e.preventDefault();setSent(true);}} className="mt-8 space-y-5">{mode!=="reset"&&mode==="register"&&<label className="block text-sm font-semibold">{t("name")}<input required className="form-control mt-2"/></label>}<label className="block text-sm font-semibold">{t("email")}<input required type="email" className="form-control mt-2"/></label>{mode!=="reset"&&<label className="block text-sm font-semibold">{t("password")}<input required type="password" minLength={8} className="form-control mt-2"/></label>}{mode==="register"&&<label className="flex gap-3 text-xs"><input type="checkbox" required className="accent-[#0D5DA7]"/>{t("registerConsent")}</label>}<button type="submit" className="primary-pill w-full !bg-[#002358] !text-white">{title}</button></form>}<div className="mt-7 flex flex-wrap justify-between gap-3 text-sm text-[#0D5DA7]">{mode!=="login"&&<Link href="/login">{t("login")}</Link>}{mode!=="register"&&<Link href="/register">{t("register")}</Link>}{mode==="login"&&<Link href="/password/reset">{t("forgot")}</Link>}</div></div></div></section></Shell>}
export function LegalPage({kind}:{kind:"terms"|"privacy"|"refund"}){const t=useCopy();const title=kind==="terms"?t("terms"):kind==="privacy"?t("privacyPolicy"):t("refundCancellation");const {language}=useLanguage();const sections=legalSections[language][kind];return <Shell><PageIntro title={title} subtitle={t("legalIntro")} image="photo-1470770841072-f978cf4d019e"/><article className="container max-w-4xl py-14"><Notice>{t("legalIntro")}</Notice>{sections.map((s,i)=><section key={s} className="my-9"><h2 className="text-2xl text-[#002358]">{i+1}. {s}</h2><p className="mt-4 leading-8 text-[#576277]">{t("legalBody")}</p></section>)}</article></Shell>}
export function NotFound(){const t=useCopy();return <Shell><section className="relative grid min-h-[75vh] place-items-center overflow-hidden px-6 pt-24 text-center text-white"><img src={photo("photo-1464822759023-fed622ff2c3b",1600)} alt="Mountain landscape" className="absolute inset-0 h-full w-full object-cover"/><div className="hero-overlay absolute inset-0"/><div className="relative z-10"><p className="text-xs font-bold tracking-[.3em]">SAFARNAMA TOURS</p><h1 className="mt-5 text-8xl">404</h1><h2 className="mt-4 text-3xl">{t("notFound")}</h2><p className="mt-4 text-white/75">{t("searchTrips")}</p><div className="mt-8 flex flex-wrap justify-center gap-3"><ButtonLink href="/" light>{t("backHome")}</ButtonLink><ButtonLink href="/tours" light>{t("tours")}</ButtonLink></div></div></section></Shell>}
