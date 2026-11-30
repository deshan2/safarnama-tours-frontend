"use client";
import { useEffect,useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { apiRequest } from "@/lib/api";
import { Shell,Notice } from "./page-ui";
export function VerifyEmailPage(){const params=useSearchParams();const token=params.get("token");const [status,setStatus]=useState("Verifying your email address…");const [error,setError]=useState("");useEffect(()=>{if(!token){setError("Verification token is missing.");return}let live=true;apiRequest("/auth/verify-email",{method:"POST",body:JSON.stringify({token})}).then(()=>{if(live)setStatus("Your email address has been verified.")}).catch(e=>{if(live)setError(e.message)});return()=>{live=false}},[token]);return <Shell><section className="container grid min-h-[65vh] place-items-center py-24"><div className="w-full max-w-lg rounded-3xl border border-[#D7E1EC] p-8 text-center">{error?<p role="alert" className="text-sm text-red-700">{error}</p>:<Notice>{status}</Notice>}<Link href="/login" className="mt-7 inline-flex rounded-full bg-[#002358] px-6 py-3 text-sm font-bold text-white">Go to sign in</Link></div></section></Shell>}
