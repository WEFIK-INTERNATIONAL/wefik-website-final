"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Loader2,
  MessageCircle,
  Phone,
  Send,
  Video,
} from "lucide-react";
import Mark from "@/components/studio/Mark";
import TransitionLink from "@/components/ui/TransitionLink";
import { useT } from "@/i18n/client";
import { m, makeT } from "@/i18n/t";
import bn from "@/i18n/booking/bn.json";
import zh from "@/i18n/booking/zh.json";
import hi from "@/i18n/booking/hi.json";
import ar from "@/i18n/booking/ar.json";
import es from "@/i18n/booking/es.json";

// Its own strings, so it reads right even when opened from the navigation.
const STRINGS = { bn, zh, hi, ar, es };

// WEFIK's own booking: how -> when -> details -> done. Also used, with
// `manage`, to pick a new time or cancel an existing booking.
const WA = "https://wa.me/919609653522";
const TG = "https://t.me/+919609653522";

const TYPES = {
  meet: {
    icon: Video,
    label: m("client.booking.type.meet", "Google Meet"),
    hint: m("client.booking.type.meet.hint", "Video call, link sent instantly"),
  },
  zoom: {
    icon: Video,
    label: m("client.booking.type.zoom", "Zoom"),
    hint: m("client.booking.type.zoom.hint", "Video call, link sent instantly"),
  },
  phone: {
    icon: Phone,
    label: m("client.booking.type.phone", "Phone call"),
    hint: m("client.booking.type.phone.hint", "We call your number"),
  },
  whatsapp: {
    icon: MessageCircle,
    label: m("client.booking.type.whatsapp", "WhatsApp call"),
    hint: m("client.booking.type.whatsapp.hint", "We call you on WhatsApp"),
  },
  telegram: {
    icon: Send,
    label: m("client.booking.type.telegram", "Telegram call"),
    hint: m("client.booking.type.telegram.hint", "We call you on Telegram"),
  },
};
const NEEDS_PHONE = ["phone", "whatsapp", "telegram"];

const visitorTz = () => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "Asia/Kolkata";
  } catch {
    return "Asia/Kolkata";
  }
};
const dayKey = (iso, tz) =>
  new Date(iso).toLocaleDateString("en-CA", { timeZone: tz });
const uuid = () =>
  crypto?.randomUUID
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

export default function BookingFlow({ manage = null, onDone }) {
  const { lang } = useT();
  const t = useMemo(() => makeT(STRINGS[lang] || null), [lang]);
  const [tz] = useState(visitorTz);
  const locale = lang === "zh" ? "zh-CN" : lang === "en" ? "en-GB" : lang;
  const [data, setData] = useState(null); // { configured, types, slots }
  const [step, setStep] = useState(manage ? "when" : "how");
  const [type, setType] = useState(manage?.booking?.type || null);
  const [day, setDay] = useState(null);
  const [slot, setSlot] = useState(null);
  const [month, setMonth] = useState(0);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    note: "",
    website: "",
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [key] = useState(uuid);

  const load = () =>
    fetch("/api/booking/slots", { cache: "no-store" })
      .then((r) => r.json())
      .then(setData)
      .catch(() => setData({ configured: false }));
  useEffect(() => {
    load();
  }, []);

  const byDay = useMemo(() => {
    const map = new Map();
    for (const s of data?.slots || []) {
      const k = dayKey(s.start, tz);
      if (!map.has(k)) map.set(k, []);
      map.get(k).push(s);
    }
    return map;
  }, [data, tz]);

  const fmt = (iso, opts) =>
    new Date(iso).toLocaleString(locale, { timeZone: tz, ...opts });
  const time = (iso) => fmt(iso, { hour: "numeric", minute: "2-digit" });
  const longWhen = (iso) =>
    fmt(iso, {
      weekday: "long",
      day: "numeric",
      month: "long",
      hour: "numeric",
      minute: "2-digit",
    });

  // Month grid (visitor's calendar), starting from this month.
  const base = new Date();
  const first = new Date(base.getFullYear(), base.getMonth() + month, 1);
  const cells = [];
  for (let i = 0; i < (first.getDay() + 6) % 7; i++) cells.push(null);
  const days = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  for (let d = 1; d <= days; d++) {
    const k = `${first.getFullYear()}-${String(first.getMonth() + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    cells.push({ d, k, open: byDay.has(k) });
  }
  const weekdays = [...Array(7)].map((_, i) =>
    new Date(2027, 0, 4 + i).toLocaleDateString(locale, { weekday: "short" })
  );

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    const body = manage
      ? { token: manage.token, action: "reschedule", start: slot.start }
      : { ...form, type, start: slot.start, tz, lang, key };
    const res = await fetch(manage ? "/api/booking/manage" : "/api/booking", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }).catch(() => null);
    const out = await res?.json().catch(() => ({}));
    setBusy(false);
    if (res?.ok) {
      setResult({ ...out.booking, token: out.token || manage?.token });
      setStep("done");
      onDone?.(out.booking);
      return;
    }
    if (out?.error === "slot_taken") {
      setError(
        t(
          "client.booking.error.taken",
          "Someone just booked that time. Please pick another."
        )
      );
      setSlot(null);
      setStep("when");
      load();
      return;
    }
    if (out?.error === "limit") {
      setError(
        t(
          "client.booking.error.limit",
          "You already have two upcoming calls with us. Reschedule one of them, or message us."
        )
      );
      return;
    }
    if (out?.error === "invalid") {
      setError(
        t(
          "client.booking.error.invalid",
          "Please check your details and try again."
        )
      );
      return;
    }
    setError(
      t(
        "client.booking.error.generic",
        "Something went wrong. Please try again, or message us instead."
      )
    );
  };

  const cancelBooking = async () => {
    setBusy(true);
    const res = await fetch("/api/booking/manage", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: manage.token, action: "cancel" }),
    }).catch(() => null);
    setBusy(false);
    if (res?.ok) {
      setResult({ ...(await res.json()).booking, cancelled: true });
      setStep("done");
    } else
      setError(
        t(
          "client.booking.error.generic",
          "Something went wrong. Please try again, or message us instead."
        )
      );
  };

  const chat = (
    <p className="text-text-muted mt-6 text-sm">
      {t("client.booking.chat", "Prefer to chat first?")}{" "}
      <a
        href={WA}
        target="_blank"
        rel="noopener noreferrer"
        className="text-accent font-medium underline underline-offset-2"
      >
        WhatsApp
      </a>{" "}
      ·{" "}
      <a
        href={TG}
        target="_blank"
        rel="noopener noreferrer"
        className="text-accent font-medium underline underline-offset-2"
      >
        Telegram
      </a>
    </p>
  );

  if (!data) {
    return (
      <div className="grid min-h-[320px] place-items-center">
        <Loader2
          className="text-accent animate-spin"
          aria-label={t("client.booking.loading", "Loading free times")}
        />
      </div>
    );
  }

  if (!data.configured) {
    return (
      <div className="p-8 text-center md:p-12">
        <Mark size={44} className="mx-auto" />
        <h2 className="text-text-primary mt-6 text-2xl font-semibold">
          {t("client.booking.off.title", "Let's find a time together")}
        </h2>
        <p className="text-text-muted mx-auto mt-3 max-w-md">
          {t(
            "client.booking.off.text",
            "Send us a message with a few times that suit you, and we'll confirm within 24 hours."
          )}
        </p>
        <TransitionLink
          href="/contact#contact-form"
          className="bg-accent mt-6 inline-flex rounded-full px-6 py-3 font-semibold text-[#0f1a05]"
        >
          {t("client.booking.off.cta", "Send a message")}
        </TransitionLink>
        {chat}
      </div>
    );
  }

  const types = data.types || [];

  return (
    <div className="grid md:grid-cols-[260px_1fr]">
      <aside className="border-b border-[var(--line)] p-6 md:border-e md:border-b-0 md:p-7">
        <Mark size={40} />
        <p className="text-text-subtle mt-5 text-xs tracking-wide uppercase">
          WEFIK
        </p>
        <h2 className="text-text-primary mt-1 text-xl font-semibold">
          {manage
            ? t("client.booking.manage.title", "Change your call")
            : t("client.booking.title", "Book a free call")}
        </h2>
        <p className="text-text-muted mt-2 text-sm">
          {t(
            "client.booking.length",
            "{n} minutes · we reply to every question",
            { n: data.duration || 30 }
          )}
        </p>
        <ul className="text-text-muted mt-5 space-y-2 text-sm">
          {type && (
            <li className="text-text-primary flex items-center gap-2">
              <Check size={15} className="text-accent" />{" "}
              {t(TYPES[type].label.key, TYPES[type].label.en)}
            </li>
          )}
          {slot && (
            <li className="text-text-primary flex items-center gap-2">
              <Check size={15} className="text-accent" /> {longWhen(slot.start)}
            </li>
          )}
          <li className="text-xs">
            {t("client.booking.tz", "Times shown in {tz}", {
              tz: tz.replace(/_/g, " "),
            })}
          </li>
        </ul>
        {manage && step !== "done" && (
          <p className="text-text-muted mt-6 text-sm">
            {t("client.booking.manage.current", "Currently booked for")}{" "}
            <b className="text-text-primary">
              {longWhen(manage.booking.start)}
            </b>
          </p>
        )}
      </aside>

      <div className="min-h-[420px] p-6 md:p-7" aria-live="polite">
        {error && (
          <p className="mb-4 rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-400">
            {error}
          </p>
        )}

        {step === "how" && (
          <>
            <h3 className="text-text-primary text-lg font-semibold">
              {t("client.booking.how", "How would you like to meet?")}
            </h3>
            <ul className="mt-5 grid gap-3 sm:grid-cols-2">
              {types.map((k) => {
                const T = TYPES[k];
                const Icon = T.icon;
                return (
                  <li key={k}>
                    <button
                      type="button"
                      onClick={() => {
                        setType(k);
                        setStep("when");
                      }}
                      className={`hover:border-accent flex w-full items-start gap-3 rounded-2xl border p-4 text-start transition-colors ${type === k ? "border-accent" : "border-[var(--line)]"}`}
                    >
                      <Icon
                        size={20}
                        className="text-accent mt-0.5 shrink-0"
                        aria-hidden="true"
                      />
                      <span>
                        <span className="text-text-primary block font-medium">
                          {t(T.label.key, T.label.en)}
                        </span>
                        <span className="text-text-muted block text-sm">
                          {t(T.hint.key, T.hint.en)}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
            {chat}
          </>
        )}

        {step === "when" && (
          <>
            {!manage && (
              <button
                type="button"
                onClick={() => setStep("how")}
                className="text-text-muted mb-3 inline-flex items-center gap-1 text-sm"
              >
                <ArrowLeft size={14} className="rtl-flip" />{" "}
                {t("client.booking.back", "Back")}
              </button>
            )}
            <div className="grid gap-6 lg:grid-cols-[1fr_200px]">
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="text-text-primary font-semibold">
                    {first.toLocaleDateString(locale, {
                      month: "long",
                      year: "numeric",
                    })}
                  </h3>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      disabled={month === 0}
                      onClick={() => setMonth((v) => v - 1)}
                      className="rounded-full p-2 disabled:opacity-30"
                      aria-label={t("client.booking.prev", "Previous month")}
                    >
                      <ChevronLeft size={18} />
                    </button>
                    <button
                      type="button"
                      disabled={month >= 1}
                      onClick={() => setMonth((v) => v + 1)}
                      className="rounded-full p-2 disabled:opacity-30"
                      aria-label={t("client.booking.next", "Next month")}
                    >
                      <ChevronRight size={18} />
                    </button>
                  </div>
                </div>
                <div className="text-text-subtle mt-3 grid grid-cols-7 gap-1 text-center text-xs">
                  {weekdays.map((w) => (
                    <span key={w}>{w}</span>
                  ))}
                </div>
                <div className="mt-2 grid grid-cols-7 gap-1">
                  {cells.map((c, i) =>
                    c ? (
                      <button
                        key={c.k}
                        type="button"
                        disabled={!c.open}
                        onClick={() => {
                          setDay(c.k);
                          setSlot(null);
                        }}
                        className={`aspect-square rounded-xl text-sm font-medium transition-colors ${
                          day === c.k
                            ? "bg-accent text-[#0f1a05]"
                            : c.open
                              ? "bg-bg-secondary text-text-primary hover:ring-accent hover:ring-1"
                              : "text-text-subtle/50"
                        }`}
                      >
                        {c.d}
                      </button>
                    ) : (
                      <span key={`e${i}`} />
                    )
                  )}
                </div>
                {byDay.size === 0 && (
                  <p className="text-text-muted mt-4 text-sm">
                    {t(
                      "client.booking.none",
                      "No free times right now. Message us and we'll find one."
                    )}
                  </p>
                )}
              </div>
              <div>
                <h3 className="text-text-primary font-semibold">
                  {day
                    ? new Date(`${day}T12:00:00`).toLocaleDateString(locale, {
                        weekday: "short",
                        day: "numeric",
                        month: "short",
                      })
                    : t("client.booking.pickDay", "Pick a day")}
                </h3>
                <ul
                  className="mt-3 max-h-[300px] space-y-2 overflow-y-auto pe-1"
                  data-lenis-prevent
                >
                  {(byDay.get(day) || []).map((s) => (
                    <li key={s.start}>
                      <button
                        type="button"
                        onClick={() => {
                          setSlot(s);
                          setStep("details");
                        }}
                        className={`hover:border-accent w-full rounded-xl border py-2.5 text-sm font-medium transition-colors ${slot?.start === s.start ? "border-accent" : "border-[var(--line)]"}`}
                      >
                        {time(s.start)}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            {manage && (
              <button
                type="button"
                onClick={cancelBooking}
                disabled={busy}
                className="text-text-muted mt-6 text-sm underline underline-offset-2"
              >
                {t("client.booking.manage.cancel", "Cancel this call instead")}
              </button>
            )}
          </>
        )}

        {step === "details" && (
          <form onSubmit={submit} className="space-y-4">
            <button
              type="button"
              onClick={() => setStep("when")}
              className="text-text-muted inline-flex items-center gap-1 text-sm"
            >
              <ArrowLeft size={14} className="rtl-flip" />{" "}
              {t("client.booking.back", "Back")}
            </button>
            <h3 className="text-text-primary text-lg font-semibold">
              {manage
                ? t(
                    "client.booking.manage.confirmTitle",
                    "Move your call to this time?"
                  )
                : t("client.booking.details", "Your details")}
            </h3>
            {!manage && (
              <>
                <input
                  className="sr-only"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  value={form.website}
                  onChange={(e) =>
                    setForm({ ...form, website: e.target.value })
                  }
                />
                {[
                  [
                    "name",
                    t("client.booking.name", "Your name"),
                    "text",
                    "name",
                    true,
                  ],
                  [
                    "email",
                    t("client.booking.email", "Email"),
                    "email",
                    "email",
                    true,
                  ],
                  [
                    "phone",
                    NEEDS_PHONE.includes(type)
                      ? t("client.booking.phone", "Phone (with country code)")
                      : t("client.booking.phoneOptional", "Phone (optional)"),
                    "tel",
                    "tel",
                    NEEDS_PHONE.includes(type),
                  ],
                ].map(([k, label, kind, auto, req]) => (
                  <label key={k} className="block">
                    <span className="text-text-primary text-sm font-medium">
                      {label}
                    </span>
                    <input
                      type={kind}
                      required={req}
                      autoComplete={auto}
                      value={form[k]}
                      onChange={(e) =>
                        setForm({ ...form, [k]: e.target.value })
                      }
                      dir={
                        kind === "email" || kind === "tel" ? "ltr" : undefined
                      }
                      className="bg-bg-card text-text-primary focus:border-accent mt-1.5 w-full rounded-xl border border-[var(--line)] px-4 py-3 outline-none"
                    />
                  </label>
                ))}
                <label className="block">
                  <span className="text-text-primary text-sm font-medium">
                    {t(
                      "client.booking.note",
                      "What would you like to discuss? (optional)"
                    )}
                  </span>
                  <textarea
                    rows={3}
                    value={form.note}
                    onChange={(e) => setForm({ ...form, note: e.target.value })}
                    className="bg-bg-card text-text-primary focus:border-accent mt-1.5 w-full rounded-xl border border-[var(--line)] px-4 py-3 outline-none"
                  />
                </label>
              </>
            )}
            <button
              type="submit"
              disabled={busy}
              className="bg-accent inline-flex items-center gap-2 rounded-full px-6 py-3 font-semibold text-[#0f1a05] disabled:opacity-60"
            >
              {busy ? <Loader2 size={16} className="animate-spin" /> : null}
              {manage
                ? t("client.booking.manage.confirm", "Confirm new time")
                : t("client.booking.confirm", "Confirm booking")}
              {!busy && <ArrowRight size={16} className="rtl-flip" />}
            </button>
          </form>
        )}

        {step === "done" && result && (
          <div className="py-6 text-center">
            <span className="bg-accent/15 text-accent mx-auto grid h-14 w-14 place-items-center rounded-full">
              <Check size={28} />
            </span>
            <h3 className="text-text-primary mt-5 text-2xl font-semibold">
              {result.cancelled
                ? t("client.booking.done.cancelled", "Your call is cancelled")
                : manage
                  ? t("client.booking.done.moved", "Your call has moved")
                  : t("client.booking.done.title", "You're booked!")}
            </h3>
            {!result.cancelled && (
              <p className="text-text-primary mt-3 font-medium">
                {longWhen(result.start)}
              </p>
            )}
            {!result.cancelled && (
              <p className="text-text-muted mt-1">
                {t(TYPES[result.type].label.key, TYPES[result.type].label.en)}
              </p>
            )}
            <p className="text-text-muted mx-auto mt-4 max-w-sm text-sm">
              {result.cancelled
                ? t(
                    "client.booking.done.cancelledText",
                    "We've let the team know. You can book a new time whenever you like."
                  )
                : t(
                    "client.booking.done.text",
                    "A confirmation with the details and a calendar invite is on its way to your email."
                  )}
            </p>
            {!result.cancelled && result.meetingUrl && (
              <a
                href={result.meetingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-accent mt-5 inline-flex rounded-full px-6 py-3 font-semibold text-[#0f1a05]"
              >
                {t("client.booking.done.join", "Open meeting link")}
              </a>
            )}
            {!result.cancelled && result.token && (
              <p className="mt-4">
                <a
                  href={`/book/manage#token=${encodeURIComponent(result.token)}`}
                  className="text-accent text-sm underline underline-offset-2"
                >
                  {t("client.booking.done.manage", "Reschedule or cancel")}
                </a>
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
