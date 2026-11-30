"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Activity, AlertCircle, CalendarDays, CreditCard, LoaderCircle,
  MapPin, MessageSquare, Package, RefreshCw, Users, Wallet, TrendingUp
} from "lucide-react";
import { gsap } from "@/lib/gsap";
import { adminApiRequest, AdminApiError } from "@/lib/admin-api";

type Total = { currency: string; _sum?: { amount?: number | string | null } };
type Translation = { locale?: string; title?: string; name?: string };
type PackageInfo = {
  id?: string;
  slug?: string;
  translations?: Translation[];
  destination?: { translations?: Translation[] };
};
type Booking = {
  id: string; reference?: string; status?: string;
  total?: number | string; currency?: string; createdAt?: string;
  user?: { firstName?: string; lastName?: string; email?: string };
  package?: PackageInfo;
};
type Enquiry = {
  id: string; name?: string; email?: string | null;
  subject?: string | null; message?: string; status?: string;
  type?: string; createdAt?: string;
};
type Departure = {
  id: string; startDate?: string; seatsTotal?: number;
  seatsBooked?: number; package?: PackageInfo;
};
type DashboardData = {
  cards: {
    customers: number; destinations: number; packages: number;
    bookings: number; todayBookings: number; pendingBookings: number;
    confirmedBookings: number; pendingPayments: number;
    pendingPaymentTotals: Total[];
    revenueThisMonthByCurrency: Total[];
    newEnquiries: number; openSupportTickets: number;
  };
  recentBookings: Booking[];
  recentEnquiries: Enquiry[];
  upcomingDepartures: Departure[];
  topPackages: { count: number; package?: PackageInfo | null }[];
  bookingTrend: { month: string; count: number }[];
  paymentTrend: { amount: number | string; currency: string; paidAt?: string | null }[];
};

const amount = (value: number | string | null | undefined) => Number(value ?? 0) || 0;
const money = (value: number | string | null | undefined, currency = "PKR") =>
  new Intl.NumberFormat(undefined, {
    style: "currency", currency, maximumFractionDigits: 0,
  }).format(amount(value));
const date = (value?: string | null) => value
  ? new Intl.DateTimeFormat(undefined, { day: "numeric", month: "short", year: "numeric" }).format(new Date(value))
  : "—";

function packageName(info?: PackageInfo | null) {
  const translations = info?.translations ?? [];
  return translations.find(x => x.locale === "en")?.title
    ?? translations[0]?.title ?? info?.slug ?? "Tour package";
}
function destinationName(info?: PackageInfo | null) {
  const translations = info?.destination?.translations ?? [];
  return translations.find(x => x.locale === "en")?.name
    ?? translations[0]?.name ?? "Destination";
}
function Empty({ children }: { children: React.ReactNode }) {
  return <div className="flex min-h-24 items-center justify-center rounded-xl border border-dashed border-slate-800 px-4 text-center text-xs text-slate-500">{children}</div>;
}
function Status({ value }: { value?: string }) {
  const status = value ?? "UNKNOWN";
  const color = ["CONFIRMED", "COMPLETED"].includes(status)
    ? "bg-emerald-500/10 text-emerald-300"
    : status === "PENDING" ? "bg-amber-500/10 text-amber-300"
    : status === "NEW" ? "bg-blue-500/10 text-blue-300"
    : ["FAILED", "CANCELLED"].includes(status) ? "bg-red-500/10 text-red-300"
    : "bg-slate-500/10 text-slate-300";
  return <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${color}`}>{status.replaceAll("_", " ")}</span>;
}
function Panel({ title, subtitle, icon: Icon, children }: {
  title: string; subtitle: string; icon: typeof Activity; children: React.ReactNode;
}) {
  return <section className="rounded-2xl border border-slate-800/90 bg-[#0d1626] p-5 sm:p-6">
    <div className="mb-5 flex items-center gap-3">
      <div className="rounded-xl bg-blue-500/10 p-2.5 text-blue-400"><Icon size={18} /></div>
      <div><h2 className="text-sm font-semibold text-white">{title}</h2><p className="mt-1 text-[11px] text-slate-500">{subtitle}</p></div>
    </div>
    {children}
  </section>;
}
function BookingChart({ data }: { data: DashboardData["bookingTrend"] }) {
  if (!data.length) return <Empty>No booking trend data available.</Empty>;
  const max = Math.max(1, ...data.map(x => x.count));
  const width = 600, height = 190, left = 28, top = 12, bottom = 28;
  const chartHeight = height - top - bottom;
  const slot = (width - left * 2) / data.length;
  const barWidth = Math.min(34, slot * 0.58);
  return <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Bookings by month" className="h-[190px] w-full">
    {[0, 1, 2, 3].map(i => {
      const y = top + chartHeight * i / 3;
      return <g key={i}><line x1={left} x2={width-left} y1={y} y2={y} stroke="#263449" strokeDasharray="4 5" /><text x="2" y={y+4} fill="#64748b" fontSize="10">{Math.round(max * (1-i/3))}</text></g>;
    })}
    {data.map((item, i) => {
      const h = item.count / max * chartHeight;
      const x = left + i * slot + (slot - barWidth) / 2;
      return <g key={item.month}><rect x={x} y={top+chartHeight-h} width={barWidth} height={Math.max(2,h)} rx="5" fill="#3478f6" /><text x={x+barWidth/2} y={height-8} textAnchor="middle" fill="#8493a8" fontSize="10">{item.month.slice(5)}</text></g>;
    })}
  </svg>;
}

export default function AdminDashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const result = await adminApiRequest<DashboardData>("/admin/dashboard/overview");
      if (!result?.cards) throw new Error("Unexpected dashboard API response.");
      setData(result);
    } catch (err) {
      setError(err instanceof AdminApiError
        ? err.status === 403 ? "Your account cannot view dashboard data." : err.message
        : err instanceof Error ? err.message : "Unable to load dashboard data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);
  useEffect(() => {
    if (!loading && data) {
      const ctx = gsap.context(() => {
        gsap.fromTo("[data-dashboard-card]", { opacity: 0, y: 14 }, {
          opacity: 1, y: 0, duration: 0.45, stagger: 0.06, ease: "power2.out",
        });
      });
      return () => ctx.revert();
    }
  }, [loading, data]);

  if (loading) return <div className="flex min-h-[350px] flex-col items-center justify-center gap-3 text-slate-400"><LoaderCircle size={28} className="animate-spin text-blue-400" /><p className="text-xs">Loading live dashboard data...</p></div>;

  if (error || !data) return <div className="flex min-h-[300px] flex-col items-center justify-center rounded-2xl border border-red-500/20 bg-red-500/[0.04] px-6 text-center"><AlertCircle size={30} className="mb-3 text-red-400" /><h2 className="font-semibold text-white">Dashboard data unavailable</h2><p className="mt-2 max-w-lg text-xs text-slate-400">{error || "No dashboard response received."}</p><button onClick={() => void load()} className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white"><RefreshCw size={14} /> Retry</button></div>;

  const c = data.cards;
  const metrics = [
    { label: "Total bookings", value: c.bookings, detail: `${c.todayBookings} created today`, icon: CalendarDays },
    { label: "Customers", value: c.customers, detail: `${c.destinations} published destinations`, icon: Users },
    { label: "Pending bookings", value: c.pendingBookings, detail: `${c.confirmedBookings} confirmed`, icon: Activity },
    { label: "Pending payments", value: c.pendingPayments, detail: "Awaiting payment completion", icon: Wallet },
    { label: "New enquiries", value: c.newEnquiries, detail: `${c.openSupportTickets} open support tickets`, icon: MessageSquare },
    { label: "Published packages", value: c.packages, detail: "Available tour packages", icon: Package },
  ];

  return <div className="space-y-6">
    <div data-dashboard-card className="flex flex-wrap items-center justify-between gap-3">
      <div><p className="text-xs text-slate-400">Here&apos;s your business at a glance.</p><p className="mt-1 text-[11px] text-slate-600">Live information from Safarnama backend</p></div>
      <button onClick={() => void load()} className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-[#101a2b] px-3 py-2 text-xs text-slate-300 hover:text-white"><RefreshCw size={13} /> Refresh data</button>
    </div>

    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {metrics.map(({ label, value, detail, icon: Icon }) => <article data-dashboard-card key={label} className="rounded-2xl border border-slate-800 bg-[#0d1626] p-5 transition hover:-translate-y-0.5 hover:border-slate-700">
        <div className="flex items-start justify-between"><div><p className="text-xs text-slate-400">{label}</p><p className="mt-3 text-3xl font-semibold text-white">{value.toLocaleString()}</p></div><div className="rounded-xl bg-blue-500/10 p-3 text-blue-400"><Icon size={19} /></div></div>
        <p className="mt-3 text-[11px] text-slate-500">{detail}</p>
      </article>)}
    </div>

    <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
      <div data-dashboard-card><Panel title="Booking overview" subtitle="Bookings grouped by month" icon={TrendingUp}><BookingChart data={data.bookingTrend} /></Panel></div>
      <div data-dashboard-card><Panel title="Revenue this month" subtitle="Completed payments, grouped by currency" icon={CreditCard}>
        {c.revenueThisMonthByCurrency.length ? <div className="space-y-4">{c.revenueThisMonthByCurrency.map(item => <div key={item.currency} className="flex items-center justify-between border-b border-slate-800 pb-3 last:border-0"><div><p className="text-xs text-slate-400">{item.currency}</p><p className="mt-1 text-xl font-semibold text-white">{money(item._sum?.amount,item.currency)}</p></div><span className="text-xs text-emerald-400">Completed</span></div>)}</div> : <Empty>No completed payments this month.</Empty>}
        <div className="mt-5 border-t border-slate-800 pt-4"><p className="mb-3 text-[10px] font-semibold uppercase tracking-wider text-slate-500">Pending payment totals</p>{c.pendingPaymentTotals.length ? <div className="flex flex-wrap gap-2">{c.pendingPaymentTotals.map(item => <span key={item.currency} className="rounded-lg bg-amber-500/10 px-3 py-2 text-xs text-amber-200">{money(item._sum?.amount,item.currency)}</span>)}</div> : <p className="text-xs text-slate-500">No pending payment amounts.</p>}</div>
      </Panel></div>
    </div>

    <div className="grid gap-6 xl:grid-cols-2">
      <div data-dashboard-card><Panel title="Recent bookings" subtitle="Latest booking activity" icon={CalendarDays}>
        {data.recentBookings.length ? <div className="overflow-x-auto"><table className="w-full min-w-[530px] text-left"><thead><tr className="border-b border-slate-800 text-[10px] uppercase text-slate-500"><th className="pb-3">Booking</th><th className="pb-3">Customer</th><th className="pb-3">Amount</th><th className="pb-3">Status</th></tr></thead><tbody>{data.recentBookings.map(b => <tr key={b.id} className="border-b border-slate-800/60 last:border-0"><td className="py-3"><p className="text-xs font-semibold text-slate-200">{b.reference ?? b.id.slice(0,8)}</p><p className="mt-1 text-[10px] text-slate-500">{date(b.createdAt)}</p></td><td className="py-3"><p className="max-w-[130px] truncate text-xs text-slate-300">{[b.user?.firstName,b.user?.lastName].filter(Boolean).join(" ") || "Customer"}</p><p className="max-w-[130px] truncate text-[10px] text-slate-500">{packageName(b.package)}</p></td><td className="py-3 text-xs text-slate-200">{money(b.total,b.currency)}</td><td className="py-3"><Status value={b.status} /></td></tr>)}</tbody></table></div> : <Empty>No bookings have been recorded yet.</Empty>}
      </Panel></div>

      <div data-dashboard-card><Panel title="Recent enquiries" subtitle="Latest customer enquiries" icon={MessageSquare}>
        {data.recentEnquiries.length ? <div className="space-y-1">{data.recentEnquiries.map(e => <div key={e.id} className="flex items-start justify-between gap-3 border-b border-slate-800/60 py-3 last:border-0"><div className="min-w-0"><p className="truncate text-xs font-semibold text-slate-200">{e.name || "Unnamed enquiry"}</p><p className="mt-1 truncate text-[11px] text-slate-400">{e.subject || e.message || e.email || "No additional details"}</p><p className="mt-1 text-[10px] text-slate-600">{date(e.createdAt)}{e.type ? ` · ${e.type}` : ""}</p></div><Status value={e.status} /></div>)}</div> : <Empty>No enquiries have been received yet.</Empty>}
      </Panel></div>
    </div>

    <div className="grid gap-6 xl:grid-cols-2">
      <div data-dashboard-card><Panel title="Upcoming departures" subtitle="Next scheduled tour departures" icon={MapPin}>
        {data.upcomingDepartures.length ? <div className="space-y-3">{data.upcomingDepartures.map(d => {
          const total = d.seatsTotal ?? 0, booked = d.seatsBooked ?? 0;
          const remaining = Math.max(0,total-booked);
          const occupancy = total ? Math.min(100,booked/total*100) : 0;
          return <div key={d.id} className="rounded-xl border border-slate-800 bg-[#101a2b]/60 p-4"><div className="flex items-start justify-between gap-3"><div className="min-w-0"><p className="truncate text-xs font-semibold text-slate-200">{packageName(d.package)}</p><p className="mt-1 text-[10px] text-slate-500">{destinationName(d.package)} · {date(d.startDate)}</p></div><span className="shrink-0 rounded-lg bg-blue-500/10 px-2.5 py-1 text-[10px] text-blue-300">{remaining} seats left</span></div><div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-800"><div className="h-full rounded-full bg-blue-500" style={{width:`${occupancy}%`}} /></div><p className="mt-2 text-[10px] text-slate-500">{booked} of {total} seats booked</p></div>;
        })}</div> : <Empty>No upcoming scheduled departures.</Empty>}
      </Panel></div>

      <div data-dashboard-card><Panel title="Top tour packages" subtitle="Most booked packages this year" icon={Package}>
        {data.topPackages.length ? <div className="space-y-4">{data.topPackages.map((item,i) => <div key={item.package?.id ?? i} className="flex items-center gap-3"><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-500/10 text-xs font-bold text-blue-300">{i+1}</span><div className="min-w-0 flex-1"><p className="truncate text-xs font-semibold text-slate-200">{packageName(item.package)}</p><p className="mt-1 truncate text-[10px] text-slate-500">{destinationName(item.package)}</p></div><div className="text-right"><p className="text-sm font-semibold text-white">{item.count}</p><p className="text-[10px] text-slate-500">bookings</p></div></div>)}</div> : <Empty>No package booking data available.</Empty>}
      </Panel></div>
    </div>

    <div data-dashboard-card><Panel title="Payment activity" subtitle="Completed payments in the returned trend period, grouped by currency" icon={Activity}>
      {data.paymentTrend.length ? <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{Object.entries(data.paymentTrend.reduce<Record<string,number>>((acc,p) => { acc[p.currency] = (acc[p.currency] ?? 0) + amount(p.amount); return acc; },{})).map(([currency,total]) => <div key={currency} className="rounded-xl border border-slate-800 bg-[#101a2b]/60 p-4"><p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">{currency}</p><p className="mt-2 text-lg font-semibold text-white">{money(total,currency)}</p></div>)}</div> : <Empty>No completed payment activity in the returned period.</Empty>}
    </Panel></div>
  </div>;
}
