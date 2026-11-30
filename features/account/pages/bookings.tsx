"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, CalendarDays, Loader2 } from "lucide-react";
import { AccountShell } from "@/features/account/components/account-shell";
import { useCopy } from "@/components/shared/use-copy";
import { useCurrency } from "@/hooks/use-currency";
import { apiRequest } from "@/lib/api";

type Booking = {
  id: string;
  reference?: string;
  status?: string;
  totalAmount?: number | string;
  total?: number | string;
  currency?: string;
  createdAt?: string;
  package?: {
    translations?: Array<{ name?: string; locale?: string }>;
  };
  departure?: {
    startDate?: string;
    endDate?: string;
  };
};

export default function AccountBookings() {
  const t = useCopy();
  const { formatCurrency } = useCurrency();

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadBookings() {
      try {
        setLoading(true);
        setError("");

        const result = await apiRequest<any>("/bookings/mine");
        const items = Array.isArray(result)
          ? result
          : Array.isArray(result?.items)
            ? result.items
            : Array.isArray(result?.bookings)
              ? result.bookings
              : [];

        if (active) setBookings(items);
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Unable to load your bookings."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadBookings();
    return () => {
      active = false;
    };
  }, []);

  const getPackageName = (booking: Booking) =>
    booking.package?.translations?.find((item) => item.locale === "en")?.name ||
    booking.package?.translations?.[0]?.name ||
    "Tour booking";

  const getDate = (value?: string) => {
    if (!value) return "Date not available";
    const date = new Date(value);
    return Number.isNaN(date.getTime())
      ? "Date not available"
      : date.toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        });
  };

  const getStatusStyle = (status?: string) => {
    const value = status?.toUpperCase();

    if (value === "CONFIRMED" || value === "COMPLETED") {
      return "bg-[#6F8B3A]/10 text-[#3B4523]";
    }

    if (value === "CANCELLED" || value === "REJECTED") {
      return "bg-red-50 text-red-700";
    }

    return "bg-amber-50 text-amber-700";
  };

  return (
    <AccountShell title={t("myBookings")}>
      <div className="space-y-4">
        {loading && (
          <div className="flex items-center justify-center gap-3 rounded-2xl border border-[#D7E1EC] p-10 text-[#578398]">
            <Loader2 className="animate-spin" size={20} />
            Loading your bookings...
          </div>
        )}

        {!loading && error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
            {error}
            <p className="mt-2 text-xs">
              Please sign in again if your session has expired.
            </p>
          </div>
        )}

        {!loading && !error && bookings.length === 0 && (
          <div className="rounded-2xl border border-[#D7E1EC] p-10 text-center">
            <CalendarDays className="mx-auto text-[#578398]" size={32} />
            <h2 className="mt-4 text-lg font-semibold text-[#002358]">
              No bookings yet
            </h2>
            <p className="mt-2 text-sm text-[#578398]">
              Your real tour bookings will appear here.
            </p>
            <Link
              href="/tours"
              className="mt-5 inline-flex rounded-xl bg-[#002358] px-5 py-3 text-sm font-bold text-white"
            >
              Explore tours
            </Link>
          </div>
        )}

        {!loading &&
          !error &&
          bookings.map((booking) => {
            const reference = booking.reference || booking.id;
            const amount = Number(
              booking.totalAmount ?? booking.total ?? 0
            );

            return (
              <article
                key={booking.id}
                className="rounded-2xl border border-[#D7E1EC] p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs text-[#578398]">
                      {reference} · {getDate(booking.departure?.startDate)}
                    </p>
                    <h2 className="mt-1 text-xl text-[#002358]">
                      {getPackageName(booking)}
                    </h2>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold ${getStatusStyle(
                      booking.status
                    )}`}
                  >
                    {(booking.status || "PENDING").replaceAll("_", " ")}
                  </span>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#EAF1F8] pt-4">
                  <strong className="text-[#002358]">
                    {formatCurrency(amount)}
                  </strong>

                  <Link
                    href={`/account/bookings/${booking.id}`}
                    className="inline-flex items-center gap-2 text-sm font-bold text-[#0D5DA7]"
                  >
                    {t("viewDetails")} <ArrowUpRight size={15} />
                  </Link>
                </div>
              </article>
            );
          })}
      </div>
    </AccountShell>
  );
}
