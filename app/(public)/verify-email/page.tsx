import { Suspense } from "react";
import { VerifyEmailPage } from "@/features/pages/verify-email-page";
export default function Page(){return <Suspense fallback={<div className="p-20 text-center">Verifying email…</div>}><VerifyEmailPage/></Suspense>}
