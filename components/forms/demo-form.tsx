"use client";

import { useCopy } from "@/components/shared/use-copy";
import { Notice } from "@/components/ui/notice";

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

export function DemoForm({ fields, button, className = "" }: { fields: string[]; button: string; className?: string }) {
  const t = useCopy(); const [sent,setSent] = useState(false);
  function submit(e: FormEvent<HTMLFormElement>) { e.preventDefault(); setSent(true); }
  return <form onSubmit={submit} className={`space-y-4 ${className}`}>{fields.map((field,i)=><label key={field} className="block text-sm font-semibold text-[#002358]">{field}<input required={i===0 || field===t("email")} type={field===t("email")?"email":"text"} placeholder={field} className="form-control mt-2"/></label>)}<button className="primary-pill !bg-[#002358] !text-white" type="submit">{button}<ArrowUpRight size={16}/></button>{sent&&<Notice>{t("success")}</Notice>}</form>;
}
