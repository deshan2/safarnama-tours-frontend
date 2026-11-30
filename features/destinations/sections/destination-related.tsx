"use client";
import type {DestinationRecord} from "../data/types";
import {useCurrency} from "@/hooks/use-currency";
import {ImageCard,SectionTitle} from "@/features/pages/page-ui";
export function DestinationRelated({current,all,title,description}:{current:DestinationRecord;all:DestinationRecord[];title:string;description:string}){const {formatCurrency}=useCurrency();const related=all.filter(item=>item.slug!==current.slug).slice(0,4);return <section className="container py-16"><SectionTitle eyebrow="KEEP DISCOVERING" title={title} description={description}/><div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{related.map(item=><ImageCard key={item.slug} image={item.image} title={item.name} meta={item.country} href={`/destinations/${item.slug}`} price={`${formatCurrency(item.price)} / person`}/>)}</div></section>}
