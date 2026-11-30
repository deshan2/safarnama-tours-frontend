"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  adminApiRequest,
  AdminApiError,
} from "@/lib/admin-api";

export function AdminAuthGuard({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function verifyAccess() {
      try {
        await adminApiRequest("/admin/dashboard/overview");

        if (active) {
          setAuthorized(true);
        }
      } catch (err) {
        if (!active) return;

        if (err instanceof AdminApiError && err.status === 401) {
          router.replace("/admin/login");
          return;
        }

        if (err instanceof AdminApiError && err.status === 403) {
          setError("Your account does not have Admin Dashboard access.");
          return;
        }

        setError("Unable to verify your Admin session. Please try again.");
      }
    }

    verifyAccess();

    return () => {
      active = false;
    };
  }, [router]);

  if (error) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#080d19] px-6 text-center text-white">
        <div className="max-w-md">
          <h1 className="text-xl font-semibold">Access unavailable</h1>
          <p className="mt-3 text-sm text-slate-400">{error}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-6 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium hover:bg-blue-500"
          >
            Try again
          </button>
        </div>
      </main>
    );
  }

  if (!authorized) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#080d19] text-sm text-slate-400">
        Verifying Admin access...
      </main>
    );
  }

  return <>{children}</>;
}
