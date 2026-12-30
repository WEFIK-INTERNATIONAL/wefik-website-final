"use client";

import { useEffect, useState } from "react";
import {
  ShieldCheck,
  Trash,
  Plus,
  CircleNotch,
  Info,
} from "@phosphor-icons/react";
import { ROLES, ROLE_LABELS } from "@/lib/auth/rbac";
import { LEVEL_LABELS, isProtected } from "@/lib/activity/access";
import {
  card,
  input,
  label,
  muted,
  pill,
  primaryButton,
  secondaryButton,
  errorBox,
  okBox,
  tableHead,
  tableBody,
  sendJson,
} from "../../ui";
import { useReason } from "../ReasonDialog";

const date = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium",
  timeZone: "Asia/Kolkata",
});
const EMPTY = {
  viewerId: "",
  scopeType: "role",
  scopeValue: "",
  level: "summary",
  expiresAt: "",
  reason: "",
};

// Admins decide who may see whose activity. Only the super admin can open
// access to admins' (or the super admin's) activity.
export default function AccessManager({ me, staff, isSuper }) {
  const [grants, setGrants] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);
  const [reasonDialog, askReason] = useReason();

  const load = async () => {
    const res = await fetch("/api/portal/activity/grants");
    const data = await res.json().catch(() => ({}));
    setGrants(res.ok ? data.grants : []);
    if (!res.ok)
      setMsg({ ok: false, text: data.error || "Couldn't load access." });
  };
  useEffect(() => {
    let live = true;
    fetch("/api/portal/activity/grants")
      .then(async (res) => ({
        ok: res.ok,
        data: await res.json().catch(() => ({})),
      }))
      .then(({ ok, data }) => {
        if (!live) return;
        setGrants(ok ? data.grants : []);
        if (!ok)
          setMsg({ ok: false, text: data.error || "Couldn't load access." });
      });
    return () => {
      live = false;
    };
  }, []);

  const viewers = staff.filter(
    (p) =>
      p.id !== me.id && p.role !== ROLES.SUPER_ADMIN && p.status === "active"
  );
  const roleChoices = Object.values(ROLES).filter(
    (r) => isSuper || !isProtected(r)
  );
  const personChoices = staff.filter(
    (p) => p.id !== form.viewerId && (isSuper || !isProtected(p.role))
  );

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    const { ok, data } = await sendJson(
      "/api/portal/activity/grants",
      "POST",
      form
    );
    setBusy(false);
    if (!ok) return setMsg({ ok: false, text: data.error || "Couldn't save." });
    setMsg({ ok: true, text: "Access granted and recorded." });
    setForm(EMPTY);
    load();
  };

  const revoke = async (g) => {
    const reason = await askReason({
      title: `Remove ${g.viewer?.name ?? "this person"}'s access to ${g.scope_label}?`,
      confirm: "Remove access",
      danger: true,
    });
    if (!reason) return;
    const { ok, data } = await sendJson(
      "/api/portal/activity/grants",
      "DELETE",
      { id: g.id, reason }
    );
    if (!ok)
      return setMsg({ ok: false, text: data.error || "Couldn't remove." });
    setMsg({ ok: true, text: "Access removed and recorded." });
    load();
  };

  const f = (k) => (e) =>
    setForm((x) => ({
      ...x,
      [k]: e.target.value,
      ...(k === "scopeType" ? { scopeValue: "" } : {}),
    }));

  return (
    <div className="space-y-6">
      {reasonDialog}
      <div className={`flex gap-3 p-4 text-xs leading-relaxed ${card}`}>
        <Info
          size={18}
          weight="duotone"
          className="mt-0.5 shrink-0"
          aria-hidden="true"
        />
        <div className="space-y-1">
          <p>
            <b>Defaults:</b> everyone sees their own activity. The super admin
            sees everyone. Admins see all staff except other admins.
          </p>
          <p>
            <b>Admins&apos; activity is private</b> unless the super admin
            grants access here. HR, managers and others see nobody else&apos;s
            activity until access is granted.
          </p>
          <p>
            <b>Levels:</b> {Object.values(LEVEL_LABELS).join(" · ")}.
          </p>
        </div>
      </div>

      <form onSubmit={save} className={`space-y-4 p-5 ${card}`}>
        <h2 className="flex items-center gap-2 text-sm font-bold">
          <Plus size={16} aria-hidden="true" /> Grant access
        </h2>
        <div className="grid gap-4 md:grid-cols-4">
          <div>
            <label className={label} htmlFor="g-viewer">
              Who gets access
            </label>
            <select
              id="g-viewer"
              required
              className={input}
              value={form.viewerId}
              onChange={f("viewerId")}
            >
              <option value="">Choose a person</option>
              {viewers.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} · {ROLE_LABELS[p.role] || p.role}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={label} htmlFor="g-scope">
              To see the activity of
            </label>
            <div className="flex gap-2">
              <select
                id="g-scope"
                className={`${input} w-28`}
                value={form.scopeType}
                onChange={f("scopeType")}
                aria-label="Scope type"
              >
                <option value="role">A role</option>
                <option value="user">A person</option>
              </select>
              <select
                required
                className={input}
                value={form.scopeValue}
                onChange={f("scopeValue")}
                aria-label="Whose activity"
              >
                <option value="">Choose</option>
                {form.scopeType === "role"
                  ? roleChoices.map((r) => (
                      <option key={r} value={r}>
                        {ROLE_LABELS[r] || r}
                      </option>
                    ))
                  : personChoices.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} · {ROLE_LABELS[p.role] || p.role}
                      </option>
                    ))}
              </select>
            </div>
          </div>
          <div>
            <label className={label} htmlFor="g-level">
              How much they see
            </label>
            <select
              id="g-level"
              className={input}
              value={form.level}
              onChange={f("level")}
            >
              {Object.entries(LEVEL_LABELS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={label} htmlFor="g-exp">
              Until (optional)
            </label>
            <input
              id="g-exp"
              type="date"
              className={input}
              value={form.expiresAt}
              onChange={f("expiresAt")}
            />
          </div>
        </div>
        <div>
          <label className={label} htmlFor="g-reason">
            Reason (kept in the activity log)
          </label>
          <input
            id="g-reason"
            required
            minLength={3}
            maxLength={1000}
            className={input}
            placeholder="For example: HR reviews intern attendance"
            value={form.reason}
            onChange={f("reason")}
          />
        </div>
        <button type="submit" className={primaryButton} disabled={busy}>
          {busy && (
            <CircleNotch
              size={14}
              className="animate-spin"
              aria-hidden="true"
            />
          )}
          Grant access
        </button>
        {msg && (
          <p className={msg.ok ? okBox : errorBox} role="status">
            {msg.text}
          </p>
        )}
      </form>

      <div className={`overflow-x-auto ${card}`}>
        {grants === null ? (
          <p className={`p-6 ${muted}`}>Loading…</p>
        ) : grants.length === 0 ? (
          <p className={`flex items-center gap-2 p-6 ${muted}`}>
            <ShieldCheck size={16} weight="duotone" aria-hidden="true" /> No
            extra access granted. Only the defaults apply.
          </p>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className={tableHead}>
              <tr>
                {[
                  "Who",
                  "Can see",
                  "Level",
                  "Until",
                  "Granted by",
                  "Reason",
                  "",
                ].map((h) => (
                  <th key={h} className="p-3 font-semibold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className={tableBody}>
              {grants.map((g) => (
                <tr key={g.id} className="align-top">
                  <td className="p-3 font-semibold">{g.viewer?.name ?? "—"}</td>
                  <td className="p-3">{g.scope_label}</td>
                  <td className="p-3">
                    <span className={pill}>{g.level}</span>
                  </td>
                  <td className="p-3 whitespace-nowrap">
                    {g.expires_at
                      ? date.format(new Date(g.expires_at))
                      : "No end date"}
                  </td>
                  <td className="p-3">{g.granted_by_name ?? "—"}</td>
                  <td className="max-w-xs p-3">{g.reason}</td>
                  <td className="p-3">
                    <button
                      type="button"
                      className={secondaryButton}
                      onClick={() => revoke(g)}
                      aria-label={`Remove access for ${g.viewer?.name}`}
                    >
                      <Trash size={14} aria-hidden="true" /> Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
