"use client";

import type { ReactNode, FormEvent } from "react";
import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, CalendarDays, Heart, Star, Users } from "lucide-react";import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { useLanguage } from "@/context/language-context";
import { useCurrency } from "@/hooks/use-currency";
import { useWishlist } from "@/context/wishlist-context";
import { localizedField, packages, photo, text } from "./page-data";

export function useCopy() {
  const { language } = useLanguage();
  return (key: string) => text[language][key] ?? text.en[key] ?? key;
}
export function Shell({ children, account = false }: { children: ReactNode; account?: boolean }) {
  return <><SiteHeader />{children}<SiteFooter /></>;
}
export function ButtonLink({ href, children, light = false }: { href: string; children: ReactNode; light?: boolean }) {
  return <Link href={href} className={`inline-flex min-h-12 items-center gap-3 rounded-full px-6 text-sm font-bold transition hover:-translate-y-0.5 ${light ? "bg-white text-[#002358] hover:bg-[#B6AA4E]" : "bg-[#002358] text-white hover:bg-[#0D5DA7]"}`}>{children}<span className="grid h-7 w-7 place-items-center rounded-full border border-current"><ArrowUpRight size={15}/></span></Link>;
}
export function Hero({ title, eyebrow, image = "photo-1470770841072-f978cf4d019e", subtitle }: { title: string; eyebrow?: string; image?: string; subtitle?: string }) {
  return <section className="relative flex min-h-[430px] items-end overflow-hidden bg-[#002358] pb-16 pt-36 text-white md:min-h-[500px] md:pb-20"><img src={photo(image,1800)} alt="" data-parallax className="absolute inset-0 h-full w-full object-cover"/><div className="hero-overlay absolute inset-0"/><div className="container relative z-10" data-reveal><p className="mb-4 text-xs font-bold uppercase tracking-[.28em] text-[#D8D18D]">{eyebrow ?? "SAFARNAMA TOURS"}</p><h1 className="max-w-4xl text-4xl font-semibold leading-tight md:text-6xl">{title}</h1>{subtitle && <p className="mt-5 max-w-2xl text-base text-white/80 md:text-lg">{subtitle}</p>}</div></section>;
}
export function SectionTitle({ eyebrow, title, description, center = false }: { eyebrow?: string; title: string; description?: string; center?: boolean }) {
  return <div className={`mb-9 max-w-3xl ${center ? "mx-auto text-center" : ""}`} data-reveal>{eyebrow && <p className="mb-3 text-xs font-bold uppercase tracking-[.22em] text-[#578398]">{eyebrow}</p>}<h2 className="text-3xl font-semibold leading-tight text-[#002358] md:text-4xl">{title}</h2>{description && <p className="mt-4 text-base leading-8 text-[#576277]">{description}</p>}</div>;
}
export function ImageCard({ image, title, meta, href, price, badge }: { image: string; title: string; meta: string; href: string; price?: string; badge?: string }) {
  const t = useCopy();
  return <article className="travel-card group" data-reveal><Link href={href} className="block"><div className="relative aspect-[4/3] overflow-hidden"><img src={photo(image,900)} alt={title} loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-105"/>{badge && <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold text-[#002358]">{badge}</span>}<span className="absolute bottom-4 right-4 grid h-10 w-10 place-items-center rounded-full bg-white text-[#002358] transition group-hover:bg-[#B6AA4E]"><ArrowUpRight size={18}/></span></div><div className="p-5"><p className="mb-2 text-xs font-bold uppercase tracking-wider text-[#578398]">{meta}</p><h3 className="text-xl text-[#002358]">{title}</h3>{price && <p className="mt-3 text-sm text-[#576277]">{t("from")} <strong className="text-lg text-[#002358]">{price}</strong> <span>{t("perPerson")}</span></p>}</div></Link></article>;
}
export function TourCard({ item, onCompare, compared }: { item: typeof packages[number]; onCompare?: (slug: string) => void; compared?: boolean }) {
  const t = useCopy(); const { formatCurrency } = useCurrency(); const { language } = useLanguage(); const { isSaved, toggle } = useWishlist(); const saved = isSaved(item.slug);
  const title = localizedField(item, "title", language);
  const place = localizedField(item, "place", language);
  const badge = localizedField(item, "badge", language);
  return <article className="travel-card group relative" data-reveal><div className="relative aspect-[4/3] overflow-hidden"><Link href={`/tours/${item.slug}`}><img src={photo(item.image,900)} alt={title} loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-105"/></Link><span className="absolute left-4 top-4 rounded-full bg-white px-3 py-1 text-[11px] font-bold text-[#002358]">{badge}</span><button type="button" aria-label={t("wishlist")} onClick={()=>toggle(item.slug)} className={`absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full ${saved?"bg-[#B6AA4E] text-[#002358]":"bg-white/95 text-[#002358]"}`}><Heart size={18} fill={saved?"currentColor":"none"}/></button></div><div className="p-5"><div className="mb-2 flex items-center justify-between text-xs text-[#576277]"><span>{place}</span><span className="inline-flex items-center gap-1 text-[#B6AA4E]"><Star size={13} fill="currentColor"/>{item.rating}</span></div><Link href={`/tours/${item.slug}`}><h3 className="text-xl text-[#002358]">{title}</h3></Link><div className="mt-4 flex flex-wrap gap-4 text-xs text-[#576277]"><span className="inline-flex items-center gap-1"><CalendarDays size={14}/>{item.days} {t("days")}</span><span className="inline-flex items-center gap-1"><Users size={14}/>{item.seats} {t("seats")}</span></div><div className="mt-5 flex items-end justify-between border-t border-[#EAF1F8] pt-4"><div><p className="text-xs text-[#576277]">{t("from")}</p><p className="font-[var(--font-heading)] text-xl font-bold text-[#002358]">{formatCurrency(item.price)}</p></div><Link href={`/tours/${item.slug}`} className="rounded-full bg-[#002358] px-4 py-2 text-xs font-bold text-white hover:bg-[#0D5DA7]">{t("viewDetails")}</Link></div>{onCompare && <label className="mt-4 flex cursor-pointer items-center gap-2 text-xs text-[#576277]"><input type="checkbox" checked={!!compared} onChange={()=>onCompare(item.slug)} className="accent-[#0D5DA7]"/>{t("compare")}</label>}</div></article>;
}
export function Notice({ children }: { children: ReactNode }) { return <div role="status" className="rounded-xl border border-[#6F8B3A]/30 bg-[#6F8B3A]/10 p-4 text-sm text-[#3B4523]">{children}</div>; }
export function DemoForm({ fields, button, className = "" }: { fields: string[]; button: string; className?: string }) {
  const t = useCopy(); const [sent,setSent] = useState(false);
  function submit(e: FormEvent<HTMLFormElement>) { e.preventDefault(); setSent(true); }
  return <form onSubmit={submit} className={`space-y-4 ${className}`}>{fields.map((field,i)=><label key={field} className="block text-sm font-semibold text-[#002358]">{field}<input required={i===0 || field===t("email")} type={field===t("email")?"email":"text"} placeholder={field} className="form-control mt-2"/></label>)}<button className="primary-pill !bg-[#002358] !text-white" type="submit">{button}<ArrowUpRight size={16}/></button>{sent&&<Notice>{t("success")}</Notice>}</form>;
}
export function PageIntro({ title, subtitle, image }: { title:string; subtitle:string; image?:string }) { const t=useCopy(); return <><Hero title={title} subtitle={subtitle} image={image}/><div className="container py-6 text-xs text-[#576277]"><Link href="/" className="hover:text-[#0D5DA7]">{t("home")}</Link><span className="mx-2">/</span><span>{title}</span></div></>; }
