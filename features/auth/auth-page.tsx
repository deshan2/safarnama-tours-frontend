"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiRequest, saveAuth, type AuthTokens } from "@/lib/api";
import { Notice, Shell, useCopy } from "@/features/pages/page-ui";

export function AuthPage({ mode }: { mode: "login" | "register" | "reset" }) {
  const t = useCopy();
  const router = useRouter();

  const title =
    mode === "login" ? t("login") :
    mode === "register" ? t("register") : t("reset");

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setBusy(true);

    try {
      if (mode === "reset") {
        setSent(true);
        return;
      }

      if (mode === "register") {
        const tokens = await apiRequest<AuthTokens>("/auth/register", {
          method: "POST",
          body: JSON.stringify({
            firstName: firstName.trim(),
            lastName: lastName.trim(),
            email: email.trim(),
            password,
            preferredLocale: "en",
            preferredCurrency: "USD",
          }),
        });
        saveAuth(tokens);
      } else {
        const tokens = await apiRequest<AuthTokens>("/auth/login", {
          method: "POST",
          body: JSON.stringify({
            email: email.trim(),
            password,
          }),
        });
        saveAuth(tokens);
      }

      router.push("/account");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Shell>
      <section className="grid min-h-[82vh] lg:grid-cols-2">
        <div className="relative hidden min-h-[650px] lg:block">
          <img
            src="https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1200&q=85"
            alt="Mountain lake"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="hero-overlay absolute inset-0" />
          <div className="absolute bottom-16 left-12 right-12 text-white">
            <p className="text-xs font-bold uppercase tracking-[.25em] text-[#D8D18D]">
              SAFARNAMA TOURS
            </p>
            <h2 className="mt-4 text-4xl">{t("authWelcome")}</h2>
          </div>
        </div>

        <div className="flex items-center justify-center px-6 pb-16 pt-32">
          <div className="w-full max-w-md">
            <p className="text-xs font-bold uppercase tracking-[.2em] text-[#578398]">
              SAFARNAMA ACCOUNT
            </p>
            <h1 className="mt-3 text-4xl text-[#002358]">{title}</h1>
            <p className="mt-3 text-sm text-[#576277]">
              {mode === "reset" ? t("demoAuth") : "Access your Safarnama Tours account."}
            </p>

            {sent ? (
              <div className="mt-8">
                <Notice>{t("success")}</Notice>
              </div>
            ) : (
              <form onSubmit={submit} className="mt-8 space-y-5">
                {error && (
                  <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                    {error}
                  </div>
                )}

                {mode === "register" && (
                  <>
                    <label className="block text-sm font-semibold">
                      {t("name")} (First name)
                      <input
                        required
                        minLength={2}
                        maxLength={80}
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        className="form-control mt-2"
                        autoComplete="given-name"
                      />
                    </label>
                    <label className="block text-sm font-semibold">
                      {t("name")} (Last name)
                      <input
                        required
                        minLength={2}
                        maxLength={80}
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        className="form-control mt-2"
                        autoComplete="family-name"
                      />
                    </label>
                  </>
                )}

                <label className="block text-sm font-semibold">
                  {t("email")}
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                    className="form-control mt-2"
                  />
                </label>

                {mode !== "reset" && (
                  <label className="block text-sm font-semibold">
                    {t("password")}
                    <input
                      required
                      type="password"
                      minLength={mode === "register" ? 10 : 1}
                      maxLength={128}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      autoComplete={mode === "login" ? "current-password" : "new-password"}
                      className="form-control mt-2"
                    />
                    {mode === "register" && (
                      <span className="mt-1 block text-xs font-normal text-[#576277]">
                        Password must be at least 10 characters.
                      </span>
                    )}
                  </label>
                )}

                {mode === "register" && (
                  <label className="flex gap-3 text-xs">
                    <input required type="checkbox" className="accent-[#0D5DA7]" />
                    {t("registerConsent")}
                  </label>
                )}

                <button
                  type="submit"
                  disabled={busy}
                  className="primary-pill w-full !bg-[#002358] !text-white disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {busy ? "Please wait..." : title}
                </button>
              </form>
            )}

            <div className="mt-7 flex flex-wrap justify-between gap-3 text-sm text-[#0D5DA7]">
              {mode !== "login" && <Link href="/login">{t("login")}</Link>}
              {mode !== "register" && <Link href="/register">{t("register")}</Link>}
              {mode === "login" && <Link href="/password/reset">{t("forgot")}</Link>}
            </div>
          </div>
        </div>
      </section>
    </Shell>
  );
}
