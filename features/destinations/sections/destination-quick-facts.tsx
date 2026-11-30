import { Clock3, Globe2, Plane, ShieldCheck, Sun, Wallet, type LucideIcon } from "lucide-react";
import type { DestinationRecord } from "../data/types";
import type { Lang } from "@/features/pages/page-data";
import { localizedField } from "@/features/pages/page-data";
export function DestinationQuickFacts({ place, language, labels }: { place: DestinationRecord; language: Lang; labels: { bestTime:string; currency:string; language:string; timezone:string; flight:string; visa:string } }) {
 const facts: {Icon:LucideIcon;label:string;value:string}[]=[
  {Icon:Sun,label:labels.bestTime,value:localizedField(place,"season",language)},
  {Icon:Wallet,label:labels.currency,value:localizedField(place,"currency",language)||"—"},
  {Icon:Globe2,label:labels.language,value:localizedField(place,"language",language)||"—"},
  {Icon:Clock3,label:labels.timezone,value:place.timezone||"—"},
  {Icon:Plane,label:labels.flight,value:localizedField(place,"flightTime",language)||"—"},
  {Icon:ShieldCheck,label:labels.visa,value:localizedField(place,"visa",language)||"—"},
 ];
 return <section className="container grid gap-3 py-8 sm:grid-cols-2 lg:grid-cols-3" data-stagger>{facts.map(({Icon,label,value})=><article key={label} data-stagger-item className="rounded-2xl border border-[#D7E1EC] bg-white p-5 shadow-sm"><div className="flex items-center gap-2 text-[#0D5DA7]"><Icon size={18}/><span className="text-xs font-semibold text-[#576277]">{label}</span></div><p className="mt-3 text-sm font-bold text-[#002358]">{value}</p></article>)}</section>;
}
