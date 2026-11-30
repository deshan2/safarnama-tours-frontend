import { Suspense } from "react";
import { PaymentResultPage } from "@/features/pages/payment-result-page";
export default function Page(){return <Suspense fallback={<div className="p-20 text-center">Loading payment status…</div>}><PaymentResultPage cancelled/></Suspense>;}
