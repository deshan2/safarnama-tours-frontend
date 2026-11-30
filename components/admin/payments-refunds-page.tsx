"use client";

import { useCallback, useEffect, useState } from "react";
import { adminApiRequest } from "@/lib/admin-api";

type Payment = {
  id: string;
  bookingId?: string;
  method?: string;
  status?: string;
  amount?: number | string;
  currency?: string;
  gatewayName?: string;
  gatewayReference?: string;
  transactionReference?: string;
  paidAt?: string;
  createdAt?: string;
  receipt?: {
    id?: string;
    fileUrl?: string;
    filePath?: string;
    rejectionReason?: string;
  } | null;
  booking?: {
    reference?: string;
    status?: string;
    user?: { firstName?: string; lastName?: string; email?: string };
    package?: { translations?: { title?: string }[] };
  };
};

type Refund = {
  id: string;
  amount?: number | string;
  currency?: string;
  status?: string;
  reason?: string;
  reference?: string;
  createdAt?: string;
  processedAt?: string;
  payment?: {
    id?: string;
    method?: string;
    booking?: {
      reference?: string;
      user?: { firstName?: string; lastName?: string; email?: string };
    };
  };
  processedBy?: { firstName?: string; lastName?: string };
};

const money = (amount?: number | string, currency = "") =>
  `${currency} ${Number(amount ?? 0).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const date = (value?: string) =>
  value ? new Date(value).toLocaleDateString() : "—";

const statusStyle = (status?: string) => {
  if (["COMPLETED", "APPROVED", "PAID"].includes(status ?? ""))
    return "bg-emerald-500/10 text-emerald-400";
  if (["FAILED", "REJECTED", "CANCELLED"].includes(status ?? ""))
    return "bg-red-500/10 text-red-400";
  if (["PENDING", "REQUESTED", "PROCESSING"].includes(status ?? ""))
    return "bg-amber-500/10 text-amber-400";
  return "bg-slate-500/10 text-slate-300";
};

export default function PaymentsRefundsPage() {
  const [tab, setTab] = useState<"payments" | "refunds">("payments");
  const [payments, setPayments] = useState<Payment[]>([]);
  const [refunds, setRefunds] = useState<Refund[]>([]);
  const [paymentStatus, setPaymentStatus] = useState("");
  const [refundStatus, setRefundStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const [page, setPage] = useState(1);
  const [paymentMeta, setPaymentMeta] = useState<any>(null);

  const loadPayments = useCallback(async () => {
    const query = new URLSearchParams({ page: String(page), limit: "20" });
    if (paymentStatus) query.set("status", paymentStatus);
    const result = await adminApiRequest<any>(`/admin/payments?${query}`);
    setPayments(result?.items ?? []);
    setPaymentMeta(result?.meta ?? null);
  }, [page, paymentStatus]);

  const loadRefunds = useCallback(async () => {
    const query = new URLSearchParams();
    if (refundStatus) query.set("status", refundStatus);
    const result = await adminApiRequest<any>(`/admin/refunds?${query}`);
    setRefunds(Array.isArray(result) ? result : result?.items ?? []);
  }, [refundStatus]);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      if (tab === "payments") await loadPayments();
      else await loadRefunds();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load records.");
    } finally {
      setLoading(false);
    }
  }, [tab, loadPayments, loadRefunds]);

  useEffect(() => { void load(); }, [load]);

  async function perform(id: string, action: () => Promise<unknown>) {
    setBusy(id);
    setError("");
    try {
      await action();
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "The action could not be completed.");
    } finally {
      setBusy("");
    }
  }

  function reviewReceipt(payment: Payment, approved: boolean) {
    const reason = approved ? undefined : window.prompt("Reason for rejecting this receipt:");
    if (!approved && !reason?.trim()) return;

    const reconcileLate =
      approved && payment.booking?.status === "PENDING"
        ? window.confirm("Is this a late payment that should reconcile an expired pending booking?")
        : false;

    void perform(payment.id, () =>
      adminApiRequest(`/admin/payments/${payment.id}/review-receipt`, {
        method: "POST",
        body: JSON.stringify({ approved, reason, reconcileLate }),
      }),
    );
  }

  function decideRefund(refund: Refund, approved: boolean) {
    const reason = window.prompt(
      approved ? "Optional approval note:" : "Reason for rejecting this refund:",
    );
    if (!approved && !reason?.trim()) return;

    void perform(refund.id, () =>
      adminApiRequest(`/admin/refunds/${refund.id}/decision`, {
        method: "PATCH",
        body: JSON.stringify({ approved, reason: reason?.trim() || undefined }),
      }),
    );
  }

  function completeRefund(refund: Refund) {
    const externalReference = window.prompt("Enter the external refund transaction reference:");
    if (!externalReference?.trim()) return;

    void perform(refund.id, () =>
      adminApiRequest(`/admin/refunds/${refund.id}/complete`, {
        method: "PATCH",
        body: JSON.stringify({ externalReference: externalReference.trim() }),
      }),
    );
  }

  const panel = "rounded-2xl border border-white/[0.07] bg-[#101a2b] p-5";
  const button = "rounded-lg px-3 py-2 text-xs font-semibold transition disabled:opacity-40";
  const primary = `${button} bg-blue-600 text-white hover:bg-blue-500`;
  const secondary = `${button} border border-white/10 bg-white/[0.04] text-slate-200 hover:bg-white/10`;
  const customerName = (user?: Payment["booking"] extends infer B ? any : never) =>
    [user?.firstName, user?.lastName].filter(Boolean).join(" ") || "—";

  return (
    <main className="min-h-screen space-y-6 bg-[#080f1d] p-4 text-slate-100 md:p-7">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-400">Finance management</p>
          <h1 className="mt-2 text-2xl font-bold md:text-3xl">Payments & Refunds</h1>
          <p className="mt-1 text-sm text-slate-400">Review incoming payments and manage refund settlements.</p>
        </div>
        <button className={secondary} onClick={() => void load()} disabled={loading}>
          {loading ? "Loading..." : "Refresh records"}
        </button>
      </header>

      <div className="flex gap-2 border-b border-white/[0.08]">
        <button onClick={() => { setTab("payments"); setPage(1); }}
          className={`border-b-2 px-4 py-3 text-sm font-semibold ${tab === "payments" ? "border-blue-500 text-blue-400" : "border-transparent text-slate-400"}`}>
          Payments
        </button>
        <button onClick={() => setTab("refunds")}
          className={`border-b-2 px-4 py-3 text-sm font-semibold ${tab === "refunds" ? "border-blue-500 text-blue-400" : "border-transparent text-slate-400"}`}>
          Refunds
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
          {error}
        </div>
      )}

      <section className={panel}>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-semibold">{tab === "payments" ? "Payment records" : "Refund requests"}</h2>
            <p className="mt-1 text-xs text-slate-400">Filter records by their current status.</p>
          </div>
          <select
            value={tab === "payments" ? paymentStatus : refundStatus}
            onChange={(e) => {
              if (tab === "payments") setPaymentStatus(e.target.value);
              else setRefundStatus(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-white/10 bg-[#0b1423] px-3 py-2 text-sm text-slate-200 outline-none focus:border-blue-500"
          >
            <option value="">All statuses</option>
            {(tab === "payments"
              ? ["PENDING", "PROCESSING", "COMPLETED", "FAILED", "REFUNDED", "PARTIALLY_REFUNDED"]
              : ["REQUESTED", "APPROVED", "PROCESSING", "COMPLETED", "REJECTED"]
            ).map((status) => <option key={status} value={status}>{status.replaceAll("_", " ")}</option>)}
          </select>
        </div>

        {loading ? (
          <div className="py-16 text-center text-sm text-slate-400">Loading records...</div>
        ) : tab === "payments" ? (
          payments.length === 0 ? (
            <div className="py-16 text-center text-sm text-slate-400">No payment records found.</div>
          ) : (
            <div className="space-y-3">
              {payments.map((payment) => {
                const pending = payment.status === "PENDING";
                const bankTransfer = payment.method === "BANK_TRANSFER" && !!payment.receipt;
                const officePayment = payment.method === "PAY_AT_OFFICE";
                return (
                  <article key={payment.id} className="rounded-xl border border-white/[0.07] bg-[#0b1423] p-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold">{payment.booking?.reference || payment.bookingId || payment.id}</span>
                          <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${statusStyle(payment.status)}`}>
                            {payment.status || "UNKNOWN"}
                          </span>
                        </div>
                        <p className="mt-2 text-sm text-slate-300">{customerName(payment.booking?.user)}</p>
                        <p className="text-xs text-slate-500">{payment.booking?.user?.email || "—"}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold">{money(payment.amount, payment.currency)}</p>
                        <p className="text-xs text-slate-400">{payment.method?.replaceAll("_", " ") || "—"}</p>
                      </div>
                    </div>
                    <div className="mt-4 grid gap-3 border-t border-white/[0.07] pt-3 text-xs text-slate-400 sm:grid-cols-2 lg:grid-cols-4">
                      <div><span className="text-slate-500">Package</span><p className="mt-1 text-slate-300">{payment.booking?.package?.translations?.[0]?.title || "—"}</p></div>
                      <div><span className="text-slate-500">Created</span><p className="mt-1 text-slate-300">{date(payment.createdAt)}</p></div>
                      <div><span className="text-slate-500">Paid at</span><p className="mt-1 text-slate-300">{date(payment.paidAt)}</p></div>
                      <div><span className="text-slate-500">Transaction</span><p className="mt-1 break-all text-slate-300">{payment.transactionReference || payment.gatewayReference || "—"}</p></div>
                    </div>
                    {payment.receipt && (
                      <div className="mt-3 rounded-lg bg-white/[0.03] p-3 text-xs text-slate-400">
                        Bank transfer receipt submitted
                        {payment.receipt.fileUrl && (
                          <a className="ml-2 text-blue-400 hover:underline" href={payment.receipt.fileUrl} target="_blank" rel="noreferrer">View receipt</a>
                        )}
                        {payment.receipt.filePath && !payment.receipt.fileUrl && <span className="ml-2 break-all">{payment.receipt.filePath}</span>}
                        {payment.receipt.rejectionReason && <p className="mt-1 text-red-300">Rejection: {payment.receipt.rejectionReason}</p>}
                      </div>
                    )}
                    {(pending && bankTransfer || pending && officePayment) && (
                      <div className="mt-4 flex flex-wrap gap-2">
                        {bankTransfer && <>
                          <button disabled={!!busy} className={primary} onClick={() => reviewReceipt(payment, true)}>Approve receipt</button>
                          <button disabled={!!busy} className={secondary} onClick={() => reviewReceipt(payment, false)}>Reject receipt</button>
                        </>}
                        {officePayment && (
                          <button disabled={!!busy} className={primary}
                            onClick={() => {
                              if (window.confirm("Confirm this Pay-at-Office payment?")) {
                                void perform(payment.id, () => adminApiRequest(`/admin/payments/${payment.id}/confirm-office`, { method: "POST" }));
                              }
                            }}>
                            Confirm office payment
                          </button>
                        )}
                        {busy === payment.id && <span className="self-center text-xs text-blue-400">Processing...</span>}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )
        ) : (
          refunds.length === 0 ? (
            <div className="py-16 text-center text-sm text-slate-400">No refund records found.</div>
          ) : (
            <div className="space-y-3">
              {refunds.map((refund) => {
                const user = refund.payment?.booking?.user;
                return (
                  <article key={refund.id} className="rounded-xl border border-white/[0.07] bg-[#0b1423] p-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold">{refund.payment?.booking?.reference || refund.id}</span>
                          <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${statusStyle(refund.status)}`}>
                            {refund.status || "UNKNOWN"}
                          </span>
                        </div>
                        <p className="mt-2 text-sm text-slate-300">{customerName(user)}</p>
                        <p className="text-xs text-slate-500">{user?.email || "—"}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold">{money(refund.amount, refund.currency)}</p>
                        <p className="text-xs text-slate-400">{refund.payment?.method?.replaceAll("_", " ") || "—"}</p>
                      </div>
                    </div>
                    <div className="mt-4 grid gap-3 border-t border-white/[0.07] pt-3 text-xs text-slate-400 sm:grid-cols-2 lg:grid-cols-4">
                      <div><span className="text-slate-500">Requested</span><p className="mt-1 text-slate-300">{date(refund.createdAt)}</p></div>
                      <div><span className="text-slate-500">Processed</span><p className="mt-1 text-slate-300">{date(refund.processedAt)}</p></div>
                      <div><span className="text-slate-500">Reference</span><p className="mt-1 break-all text-slate-300">{refund.reference || "—"}</p></div>
                      <div><span className="text-slate-500">Processed by</span><p className="mt-1 text-slate-300">{customerName(refund.processedBy)}</p></div>
                    </div>
                    {refund.reason && <p className="mt-3 text-xs text-slate-400">Reason: {refund.reason}</p>}
                    <div className="mt-4 flex flex-wrap gap-2">
                      {refund.status === "REQUESTED" && <>
                        <button disabled={!!busy} className={primary} onClick={() => decideRefund(refund, true)}>Approve refund</button>
                        <button disabled={!!busy} className={secondary} onClick={() => decideRefund(refund, false)}>Reject refund</button>
                      </>}
                      {["APPROVED", "PROCESSING"].includes(refund.status || "") && (
                        <button disabled={!!busy} className={primary} onClick={() => completeRefund(refund)}>Complete settlement</button>
                      )}
                      {busy === refund.id && <span className="self-center text-xs text-blue-400">Processing...</span>}
                    </div>
                  </article>
                );
              })}
            </div>
          )
        )}

        {tab === "payments" && paymentMeta?.pages > 1 && (
          <div className="mt-5 flex items-center justify-between border-t border-white/[0.07] pt-4">
            <span className="text-xs text-slate-400">Page {paymentMeta.page} of {paymentMeta.pages} · {paymentMeta.total} records</span>
            <div className="flex gap-2">
              <button className={secondary} disabled={page <= 1 || loading} onClick={() => setPage((p) => p - 1)}>Previous</button>
              <button className={secondary} disabled={page >= paymentMeta.pages || loading} onClick={() => setPage((p) => p + 1)}>Next</button>
            </div>
          </div>
        )}
        {tab === "refunds" && refunds.length === 100 && (
          <p className="mt-4 text-xs text-slate-500">Showing up to 100 refund records, as supported by the current API.</p>
        )}
      </section>
    </main>
  );
}