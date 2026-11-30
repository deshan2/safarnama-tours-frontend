"use client";

import { useCopy } from "@/components/shared/use-copy";
import { Hero } from "@/components/sections/hero";

import type { ReactNode, FormEvent } from "react";
import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Heart, Star } from "lucide-react";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { useLanguage } from "@/context/language-context";
import { useCurrency } from "@/hooks/use-currency";
import { useWishlist } from "@/context/wishlist-context";
import { localizedField, packages, photo, text } from "@/features/pages/page-data";

export function PageIntro({ title, subtitle, image }: { title:string; subtitle:string; image?:string }) { const t=useCopy(); return <><Hero title={title} subtitle={subtitle} image={image}/><div className="container py-6 text-xs text-[#576277]"><Link href="/" className="hover:text-[#0D5DA7]">{t("home")}</Link><span className="mx-2">/</span><span>{title}</span></div></>; }
