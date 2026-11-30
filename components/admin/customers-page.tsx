"use client";

import { useCallback, useEffect, useState } from "react";
import { adminApiRequest, getAdminAccessToken } from "@/lib/admin-api";

type Customer = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string | null;
  status: string;
  preferredLocale?: string;
  preferredCurrency?: string;
  createdAt?: string;
  profile?: {
    dateOfBirth?: string | null;
    gender?: string | null;
    address?: string | null;
    city?: string | null;
    country?: string | null;
    emergencyName?: string | null;
    emergencyPhone?: string | null;
    marketingConsent?: boolean;
  } | null;
  _count?: { bookings?: number };
};

type Booking = {
  id: string;
  reference?: string;
  status?: string;
  totalAmount?: number | string;
  paidAmount?: number | string;
  currency?: string;
  createdAt?: string;
  package?: { translations?: { title?: string }[] };
  departure?: { startDate?: string; endDate?: string };
  payments?: { status?: string; amount?: number | string; currency?: string; method?: string }[];
};

type CustomerHistory = {
  customer: Customer;
  bookings: Booking[];
};

const date = (value?: string) =>
  value ? new Date(value).toLocaleDateString() : "—";

const money = (amount?: number | string, currency = "") =>
  `${currency} ${Number(amount ?? 0).toLocaleString()}`;

const statusClass = (status: string) =>
  status === "ACTIVE"
    ? "bg-emerald-500/10 text-emerald-400"
    : "bg-slate-500/10 text-slate-300";

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<CustomerHistory | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [busy, setBusy] = useState("");

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    status: "ACTIVE",
    preferredLocale: "en",
    preferredCurrency: "PKR",
  });

  const loadCustomers = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: "20",
      });
      if (search.trim()) params.set("search", search.trim());
      if (status) params.set("status", status);

      const result = await adminApiRequest<any>(
        `/admin/resources/customers?${params.toString()}`
      );

      setCustomers(result?.items ?? []);
      setMeta(result?.meta ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load customers.");
    } finally {
      setLoading(false);
    }
  }, [page, search, status]);

  useEffect(() => {
    const timer = window.setTimeout(() => void loadCustomers(), 300);
    return () => window.clearTimeout(timer);
  }, [loadCustomers]);

  async function openCustomer(customer: Customer) {
    setSelected(null);
    setDetailLoading(true);
    setEditing(false);
    setError("");

    try {
      const result = await adminApiRequest<CustomerHistory>(
        `/admin/customers/${customer.id}/bookings`
      );
      setSelected(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load customer details.");
    } finally {
      setDetailLoading(false);
    }
  }

  function startEditing(customer: Customer) {
    setForm({
      firstName: customer.firstName ?? "",
      lastName: customer.lastName ?? "",
      email: customer.email ?? "",
      phone: customer.phone ?? "",
      status: customer.status ?? "ACTIVE",
      preferredLocale: customer.preferredLocale ?? "en",
      preferredCurrency: customer.preferredCurrency ?? "PKR",
    });
    setEditing(true);
  }

  async function saveCustomer() {
    if (!selected) return;

    setSaving(true);
    setError("");
    try {
      await adminApiRequest(`/admin/resources/customers/${selected.customer.id}`, {
        method: "PATCH",
        body: JSON.stringify(form),
      });

      setEditing(false);
      await loadCustomers();
      await openCustomer({
        ...selected.customer,
        ...form,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update customer.");
    } finally {
      setSaving(false);
    }
  }

  async function deleteCustomer(customer: Customer) {
    const confirmed = window.confirm(
      `Soft-delete customer ${customer.firstName} ${customer.lastName}?`
    );
    if (!confirmed) return;

    setBusy(customer.id);
    setError("");
    try {
      await adminApiRequest(`/admin/resources/customers/${customer.id}`, {
        method: "DELETE",
      });
      setSelected(null);
      await loadCustomers();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to delete customer.");
    } finally {
      setBusy("");
    }
  }

  async function exportCustomers(format: "csv" | "xlsx") {
    setError("");
    try {
      const token = getAdminAccessToken();
      const base = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001/api";
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (status) params.set("status", status);

      const response = await fetch(
        `${base}/admin/resources/customers/export.${format}?${params}`,
        { headers: token ? { Authorization: `Bearer ${token}` } : {} }
      );

      if (!response.ok) throw new Error(`Export failed (${response.status}).`);

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `safarnama-customers.${format}`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Export failed.");
    }
  }

  const panel = "rounded-2xl border border-white/[0.07] bg-[#101a2b] p-5";
  const input = "w-full rounded-lg border border-white/10 bg-[#0b1423] px-3 py-2.5 text-sm text-slate-100 outline-none focus:border-blue-500";
  const button = "rounded-lg px-3 py-2 text-xs font-semibold transition disabled:opacity-40";
  const primary = `${button} bg-blue-600 text-white hover:bg-blue-500`;
  const secondary = `${button} border border-white/10 bg-white/[0.04] text-slate-200 hover:bg-white/10`;

  return (
    <main className="min-h-screen space-y-6 bg-[#080f1d] p-4 text-slate-100 md:p-7">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-400">Customer relationship management</p>
          <h1 className="mt-2 text-2xl font-bold md:text-3xl">Customers</h1>
          <p className="mt-1 text-sm text-slate-400">Manage customer accounts and view their booking history.</p>
        </div>
        <div className="flex gap-2">
          <button className={secondary} onClick={() => void exportCustomers("csv")}>Export CSV</button>
          <button className={secondary} onClick={() => void exportCustomers("xlsx")}>Export Excel</button>
        </div>
      </header>

      {error && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
          {error}
        </div>
      )}

      <section className={panel}>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-semibold">Customer directory</h2>
            <p className="mt-1 text-xs text-slate-400">
              {meta?.total ?? customers.length} customer records
            </p>
          </div>
          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
            <input
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search name, email or phone..."
              className={`${input} sm:w-72`}
            />
            <select
              value={status}
              onChange={(e) => { setStatus(e.target.value); setPage(1); }}
              className={`${input} sm:w-36`}
            >
              <option value="">All statuses</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="py-16 text-center text-sm text-slate-400">Loading customers...</div>
        ) : customers.length === 0 ? (
          <div className="py-16 text-center text-sm text-slate-400">No customers found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead>
                <tr className="border-b border-white/[0.08] text-xs text-slate-500">
                  <th className="px-3 py-3 font-medium">Customer</th>
                  <th className="px-3 py-3 font-medium">Phone</th>
                  <th className="px-3 py-3 font-medium">Bookings</th>
                  <th className="px-3 py-3 font-medium">Joined</th>
                  <th className="px-3 py-3 font-medium">Status</th>
                  <th className="px-3 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((customer) => (
                  <tr key={customer.id} className="border-b border-white/[0.05] hover:bg-white/[0.02]">
                    <td className="px-3 py-4">
                      <button onClick={() => void openCustomer(customer)} className="text-left hover:text-blue-400">
                        <p className="font-semibold">{customer.firstName} {customer.lastName}</p>
                        <p className="mt-1 text-xs text-slate-500">{customer.email}</p>
                      </button>
                    </td>
                    <td className="px-3 py-4 text-slate-300">{customer.phone || "—"}</td>
                    <td className="px-3 py-4 text-slate-300">{customer._count?.bookings ?? 0}</td>
                    <td className="px-3 py-4 text-slate-400">{date(customer.createdAt)}</td>
                    <td className="px-3 py-4">
                      <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${statusClass(customer.status)}`}>
                        {customer.status}
                      </span>
                    </td>
                    <td className="px-3 py-4 text-right">
                      <button className={secondary} onClick={() => void openCustomer(customer)}>View</button>
                      <button
                        className={`${secondary} ml-2`}
                        disabled={busy === customer.id}
                        onClick={() => void deleteCustomer(customer)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {meta?.pages > 1 && (
          <div className="mt-5 flex items-center justify-between border-t border-white/[0.07] pt-4">
            <span className="text-xs text-slate-400">Page {meta.page} of {meta.pages}</span>
            <div className="flex gap-2">
              <button className={secondary} disabled={page <= 1 || loading} onClick={() => setPage((p) => p - 1)}>Previous</button>
              <button className={secondary} disabled={page >= meta.pages || loading} onClick={() => setPage((p) => p + 1)}>Next</button>
            </div>
          </div>
        )}
      </section>

      {(detailLoading || selected) && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/70 p-3 py-8 backdrop-blur-sm md:p-8">
          <section className="w-full max-w-4xl rounded-2xl border border-white/10 bg-[#101a2b] p-5 shadow-2xl md:p-7">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-widest text-blue-400">Customer profile</p>
                <h2 className="mt-1 text-xl font-bold">
                  {selected ? `${selected.customer.firstName} ${selected.customer.lastName}` : "Loading..."}
                </h2>
              </div>
              <button className={secondary} onClick={() => { setSelected(null); setEditing(false); }}>Close</button>
            </div>

            {detailLoading ? (
              <div className="py-16 text-center text-sm text-slate-400">Loading customer information...</div>
            ) : selected && (
              <div className="mt-6 space-y-6">
                {editing ? (
                  <div className="grid gap-4 sm:grid-cols-2">
                    {([
                      ["firstName", "First name"],
                      ["lastName", "Last name"],
                      ["email", "Email"],
                      ["phone", "Phone"],
                      ["preferredLocale", "Preferred language"],
                      ["preferredCurrency", "Preferred currency"],
                    ] as const).map(([key, label]) => (
                      <label key={key} className="space-y-1.5 text-xs text-slate-400">
                        {label}
                        <input
                          className={input}
                          value={form[key]}
                          onChange={(e) => setForm((current) => ({ ...current, [key]: e.target.value }))}
                        />
                      </label>
                    ))}
                    <label className="space-y-1.5 text-xs text-slate-400">
                      Account status
                      <select className={input} value={form.status}
                        onChange={(e) => setForm((current) => ({ ...current, status: e.target.value }))}>
                        <option value="ACTIVE">Active</option>
                        <option value="INACTIVE">Inactive</option>
                      </select>
                    </label>
                    <div className="flex items-end gap-2">
                      <button className={primary} disabled={saving} onClick={() => void saveCustomer()}>
                        {saving ? "Saving..." : "Save changes"}
                      </button>
                      <button className={secondary} onClick={() => setEditing(false)}>Cancel</button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="text-sm text-slate-300">{selected.customer.email}</p>
                        <p className="mt-1 text-xs text-slate-500">{selected.customer.phone || "No phone number"}</p>
                      </div>
                      <button className={primary} onClick={() => startEditing(selected.customer)}>Edit customer</button>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {[
                        ["Account status", selected.customer.status],
                        ["Joined", date(selected.customer.createdAt)],
                        ["Language", selected.customer.preferredLocale || "—"],
                        ["Currency", selected.customer.preferredCurrency || "—"],
                        ["Date of birth", date(selected.customer.profile?.dateOfBirth ?? undefined)],
                        ["Gender", selected.customer.profile?.gender || "—"],
                        ["City", selected.customer.profile?.city || "—"],
                        ["Country", selected.customer.profile?.country || "—"],
                        ["Address", selected.customer.profile?.address || "—"],
                        ["Emergency contact", selected.customer.profile?.emergencyName || "—"],
                        ["Emergency phone", selected.customer.profile?.emergencyPhone || "—"],
                        ["Marketing consent", selected.customer.profile?.marketingConsent ? "Yes" : "No"],
                      ].map(([label, value]) => (
                        <div key={label} className="rounded-xl bg-[#0b1423] p-3">
                          <p className="text-[11px] text-slate-500">{label}</p>
                          <p className="mt-1 break-words text-sm text-slate-200">{value}</p>
                        </div>
                      ))}
                    </div>
                  </>
                )}

                <div>
                  <h3 className="mb-3 font-semibold">Booking history ({selected.bookings?.length ?? 0})</h3>
                  {!selected.bookings?.length ? (
                    <div className="rounded-xl bg-[#0b1423] p-6 text-center text-sm text-slate-400">
                      No bookings found for this customer.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {selected.bookings.map((booking) => (
                        <article key={booking.id} className="rounded-xl border border-white/[0.07] bg-[#0b1423] p-4">
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                              <p className="font-semibold">{booking.reference || booking.id}</p>
                              <p className="mt-1 text-xs text-slate-400">
                                {booking.package?.translations?.[0]?.title || "Tour package"}
                              </p>
                            </div>
                            <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${statusClass(booking.status === "CANCELLED" ? "INACTIVE" : "ACTIVE")}`}>
                              {booking.status || "—"}
                            </span>
                          </div>
                          <div className="mt-3 grid gap-3 text-xs sm:grid-cols-3">
                            <div><span className="text-slate-500">Booking date</span><p className="mt-1 text-slate-300">{date(booking.createdAt)}</p></div>
                            <div><span className="text-slate-500">Departure</span><p className="mt-1 text-slate-300">{date(booking.departure?.startDate)}</p></div>
                            <div><span className="text-slate-500">Payments</span>
                              <p className="mt-1 text-slate-300">
                                {booking.payments?.length
                                  ? booking.payments.map((payment) => `${payment.status}: ${money(payment.amount, payment.currency)}`).join(" · ")
                                  : "No payment records"}
                              </p>
                            </div>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </section>
        </div>
      )}
    </main>
  );
}