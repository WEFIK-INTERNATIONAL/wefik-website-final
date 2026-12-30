"use client";

import { useMemo, useState } from "react";
import {
  MagnifyingGlass as Search,
  X,
  CircleNotch as Loader2,
  ArrowSquareOut as ExternalLink,
  Phone,
  EnvelopeSimple as Mail,
} from "@phosphor-icons/react";
import {
  card,
  muted,
  input,
  label,
  primaryButton,
  secondaryButton,
  pill,
  errorBox,
  okBox,
  tableHead,
  tableBody,
} from "../../ui";

const TABS = [
  ["overview", "Overview"],
  ["leads", "All leads"],
  ["followups", "Follow-ups due"],
  ["review", "Needs review"],
  ["outreach", "Outreach log"],
  ["fix", "Needs layout fix"],
];

const isLink = (h, v) =>
  /^https?:\/\//.test(v) && /URL|Link|Facebook|Instagram|Sources/i.test(h);
const parseDay = (v) => {
  const d = v && new Date(`${v} UTC`);
  return d && !Number.isNaN(d.getTime()) ? d.toISOString().slice(0, 10) : "";
};
const today = () => new Date().toISOString().slice(0, 10);

function Count({ title, value, onClick }) {
  return (
    <button type="button" onClick={onClick} className={`${card} p-4 text-left`}>
      <p className={muted}>{title}</p>
      <p className="mt-1 text-2xl font-bold">{value}</p>
    </button>
  );
}

function Breakdown({ title, counts }) {
  const rows = Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8);
  return (
    <div className={`${card} p-4`}>
      <p className="mb-2 text-xs font-semibold">{title}</p>
      {rows.length === 0 ? (
        <p className={muted}>Nothing yet.</p>
      ) : (
        <ul className="space-y-1 text-xs">
          {rows.map(([k, n]) => (
            <li key={k} className="flex justify-between gap-3">
              <span>{k}</span>
              <b>{n}</b>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

async function send(url, method, body) {
  const res = await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Couldn't save.");
  return data;
}

function LeadPanel({
  lead,
  headers,
  groups,
  lists,
  canEdit,
  onClose,
  onSaved,
}) {
  const [form, setForm] = useState({
    "Human Review": lead["Human Review"] || "",
    "Lead Status": lead["Lead Status"] || "",
    "Assigned To": lead["Assigned To"] || "",
    "DND Checked": lead["DND Checked"] || "",
    "Next Follow-up": parseDay(lead["Next Follow-up"]),
    Notes: lead.Notes || "",
  });
  const [log, setLog] = useState({
    channel: "",
    outcome: "",
    agent: "",
    notes: "",
    nextFollowUp: "",
  });
  const [busy, setBusy] = useState("");
  const [msg, setMsg] = useState(null);
  const id = encodeURIComponent(lead["Lead ID"]);

  const changed = Object.fromEntries(
    Object.entries(form).filter(([k, v]) =>
      k === "Next Follow-up" ? v !== parseDay(lead[k]) : v !== (lead[k] || "")
    )
  );

  const save = async () => {
    setBusy("save");
    setMsg(null);
    try {
      const { updates } = await send(`/api/portal/prospects/${id}`, "PATCH", {
        changes: changed,
      });
      onSaved(lead["Lead ID"], updates);
      setMsg({ ok: true, text: "Saved to the Lead Sheet." });
    } catch (e) {
      setMsg({ ok: false, text: e.message });
    } finally {
      setBusy("");
    }
  };

  const logOutreach = async (e) => {
    e.preventDefault();
    if (
      log.outcome === "Asked not to contact" &&
      !window.confirm(
        "This adds the lead to Do Not Contact permanently. Continue?"
      )
    )
      return;
    setBusy("log");
    setMsg(null);
    try {
      const r = await send(`/api/portal/prospects/${id}/outreach`, "POST", log);
      if (r.doNotContact)
        onSaved(lead["Lead ID"], { "Lead Status": "Do Not Contact" });
      setLog({
        channel: "",
        outcome: "",
        agent: "",
        notes: "",
        nextFollowUp: "",
      });
      setMsg({
        ok: true,
        text: r.doNotContact
          ? "Logged, and added to Do Not Contact."
          : "Logged in the Outreach Log.",
      });
    } catch (e) {
      setMsg({ ok: false, text: e.message });
    } finally {
      setBusy("");
    }
  };

  const byGroup = headers.filter(Boolean).reduce((m, h) => {
    const g = groups[h] || "Other";
    (m[g] ??= []).push(h);
    return m;
  }, {});
  const dnc =
    lead["Lead Status"] === "Do Not Contact" ||
    lead["DND Checked"] === "On DND";

  const select = (field, list) => (
    <select
      id={`f-${field}`}
      className={input}
      value={form[field]}
      onChange={(e) => setForm({ ...form, [field]: e.target.value })}
    >
      <option value="">—</option>
      {lists[list].map((v) => (
        <option key={v}>{v}</option>
      ))}
    </select>
  );

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/40"
      onClick={onClose}
    >
      <aside
        className="h-full w-full max-w-2xl overflow-y-auto bg-[var(--color-bg-card,#fff)] p-6 shadow-xl dark:bg-[var(--color-bg-card,#141414)]"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="lead-title"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className={muted}>
              {lead["Lead ID"]} · row {lead._row}
            </p>
            <h2 id="lead-title" className="text-xl font-bold">
              {lead["Business Name"]}
            </h2>
            <p className={muted}>
              {[lead.Category, lead.City, lead.State]
                .filter(Boolean)
                .join(" · ")}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className={secondaryButton}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {dnc && (
          <p className={`${errorBox} mt-4`}>
            Do not contact this business (status or DND register). Check before
            any call or message.
          </p>
        )}
        <div className="mt-4 flex flex-wrap gap-2">
          {lead.Phone && lead["Ready To Call"]?.startsWith("Ready") && !dnc && (
            <a
              className={secondaryButton}
              href={`tel:${lead.Phone.replace(/\s/g, "")}`}
            >
              <Phone className="h-3.5 w-3.5" /> Call
            </a>
          )}
          {lead.Email && !dnc && (
            <a className={secondaryButton} href={`mailto:${lead.Email}`}>
              <Mail className="h-3.5 w-3.5" /> Email
            </a>
          )}
        </div>

        {canEdit && (
          <section className={`${card} mt-5 space-y-3 p-4`}>
            <h3 className="text-sm font-bold">Update</h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className={label} htmlFor="f-Human Review">
                  Human review
                </label>
                {select("Human Review", "humanReview")}
              </div>
              <div>
                <label className={label} htmlFor="f-Lead Status">
                  Lead status
                </label>
                {select("Lead Status", "leadStatus")}
              </div>
              <div>
                <label className={label} htmlFor="f-Assigned To">
                  Assigned to
                </label>
                {select("Assigned To", "agents")}
              </div>
              <div>
                <label className={label} htmlFor="f-DND Checked">
                  DND checked
                </label>
                {select("DND Checked", "dnd")}
              </div>
              <div>
                <label className={label} htmlFor="f-next">
                  Next follow-up
                </label>
                <input
                  id="f-next"
                  type="date"
                  className={input}
                  value={form["Next Follow-up"]}
                  onChange={(e) =>
                    setForm({ ...form, "Next Follow-up": e.target.value })
                  }
                />
              </div>
            </div>
            <div>
              <label className={label} htmlFor="f-notes">
                Notes
              </label>
              <textarea
                id="f-notes"
                rows={3}
                maxLength={2000}
                className={input}
                value={form.Notes}
                onChange={(e) => setForm({ ...form, Notes: e.target.value })}
              />
            </div>
            <button
              type="button"
              className={primaryButton}
              disabled={!Object.keys(changed).length || busy}
              onClick={save}
            >
              {busy === "save" && (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              )}
              {Object.keys(changed).length ? "Save changes" : "No changes"}
            </button>
          </section>
        )}

        {canEdit && !dnc && (
          <form onSubmit={logOutreach} className={`${card} mt-4 space-y-3 p-4`}>
            <h3 className="text-sm font-bold">Log a call, message or visit</h3>
            <div className="grid gap-3 sm:grid-cols-3">
              {[
                ["channel", "Channel", "channels"],
                ["outcome", "Outcome", "outcomes"],
                ["agent", "Agent", "agents"],
              ].map(([k, t, l]) => (
                <div key={k}>
                  <label className={label} htmlFor={`l-${k}`}>
                    {t}
                  </label>
                  <select
                    id={`l-${k}`}
                    className={input}
                    required={k !== "agent"}
                    value={log[k]}
                    onChange={(e) => setLog({ ...log, [k]: e.target.value })}
                  >
                    <option value="">—</option>
                    {lists[l].map((v) => (
                      <option key={v}>{v}</option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
            <div className="grid gap-3 sm:grid-cols-[1fr_12rem]">
              <div>
                <label className={label} htmlFor="l-notes">
                  Notes
                </label>
                <input
                  id="l-notes"
                  className={input}
                  maxLength={2000}
                  value={log.notes}
                  onChange={(e) => setLog({ ...log, notes: e.target.value })}
                />
              </div>
              <div>
                <label className={label} htmlFor="l-next">
                  Next follow-up
                </label>
                <input
                  id="l-next"
                  type="date"
                  className={input}
                  value={log.nextFollowUp}
                  onChange={(e) =>
                    setLog({ ...log, nextFollowUp: e.target.value })
                  }
                />
              </div>
            </div>
            <button
              type="submit"
              className={primaryButton}
              disabled={Boolean(busy)}
            >
              {busy === "log" && (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              )}
              Add to Outreach Log
            </button>
          </form>
        )}

        {msg && (
          <p className={`${msg.ok ? okBox : errorBox} mt-4`} role="status">
            {msg.text}
          </p>
        )}

        <div className="mt-6 space-y-5">
          {Object.entries(byGroup).map(([g, fields]) => {
            const shown = fields.filter((h) => lead[h]);
            if (!shown.length) return null;
            return (
              <section key={g}>
                <h3 className="mb-2 text-xs font-bold tracking-wider uppercase">
                  {g}
                </h3>
                <dl className="grid gap-x-4 gap-y-2 text-xs sm:grid-cols-[11rem_1fr]">
                  {shown.map((h) => (
                    <div key={h} className="contents">
                      <dt className={muted}>{h}</dt>
                      <dd className="break-words whitespace-pre-line">
                        {isLink(h, lead[h]) ? (
                          <a
                            href={lead[h]}
                            target="_blank"
                            rel="noopener noreferrer nofollow"
                            className="inline-flex items-center gap-1 underline"
                          >
                            {lead[h].replace(/^https?:\/\//, "").slice(0, 60)}{" "}
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        ) : (
                          lead[h]
                        )}
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>
            );
          })}
        </div>
      </aside>
    </div>
  );
}

export default function ProspectsClient({
  leads: initial,
  groups,
  headers,
  lists,
  outreach,
  summary,
  dncCount,
  canEdit,
}) {
  const [leads, setLeads] = useState(initial);
  const [tab, setTab] = useState("overview");
  const [q, setQ] = useState("");
  const [filters, setFilters] = useState({
    Category: "",
    City: "",
    "Lead Status": "",
    "Human Review": "",
  });
  const [open, setOpen] = useState(null);
  const real = leads.filter((l) => !l._sample && !l._malformed);
  const values = (k) =>
    [...new Set(real.map((l) => l[k]).filter(Boolean))].sort();

  const shown = useMemo(() => {
    let list = real;
    if (tab === "followups")
      list = list
        .filter(
          (l) =>
            parseDay(l["Next Follow-up"]) &&
            parseDay(l["Next Follow-up"]) <= today()
        )
        .sort((a, b) =>
          parseDay(a["Next Follow-up"]).localeCompare(
            parseDay(b["Next Follow-up"])
          )
        );
    if (tab === "review")
      list = list.filter(
        (l) => !l["Human Review"] || l["Human Review"] === "Pending"
      );
    for (const [k, v] of Object.entries(filters))
      if (v) list = list.filter((l) => l[k] === v);
    const s = q.trim().toLowerCase();
    if (s)
      list = list.filter((l) =>
        [
          l["Lead ID"],
          l["Business Name"],
          l.Phone,
          l.Email,
          l.City,
          l.Category,
        ].some((x) => x?.toLowerCase().includes(s))
      );
    return list;
  }, [real, tab, filters, q]);

  const onSaved = (id, updates) => {
    setLeads((prev) =>
      prev.map((l) => (l["Lead ID"] === id ? { ...l, ...updates } : l))
    );
    setOpen((o) => (o && o["Lead ID"] === id ? { ...o, ...updates } : o));
  };

  const table = (rows) =>
    rows.length === 0 ? (
      <p className={`${card} p-8 text-center ${muted}`}>No leads match.</p>
    ) : (
      <div className={`overflow-x-auto ${card}`}>
        <table className="w-full text-left text-xs">
          <thead className={tableHead}>
            <tr>
              {[
                "Business",
                "Category",
                "City",
                "Status",
                "Review",
                "Score",
                "Assigned",
                "Follow-up",
              ].map((h) => (
                <th key={h} className="p-3 font-semibold whitespace-nowrap">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className={tableBody}>
            {rows.slice(0, 500).map((l) => (
              <tr
                key={l._row}
                className="cursor-pointer align-top hover:bg-black/5 dark:hover:bg-white/5"
                onClick={() => setOpen(l)}
              >
                <td className="p-3">
                  <button
                    type="button"
                    className="text-left font-semibold underline-offset-2 hover:underline"
                    onClick={() => setOpen(l)}
                  >
                    {l["Business Name"]}
                  </button>
                  <div className={muted}>{l["Lead ID"]}</div>
                </td>
                <td className="p-3">{l.Category}</td>
                <td className="p-3">{l.City}</td>
                <td className="p-3">{l["Lead Status"] || "—"}</td>
                <td className="p-3">{l["Human Review"] || "Pending"}</td>
                <td className="p-3">{l.Score}</td>
                <td className="p-3">{l["Assigned To"]}</td>
                <td className="p-3 whitespace-nowrap">{l["Next Follow-up"]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );

  const malformed = leads.filter((l) => l._malformed);

  return (
    <div className="space-y-5">
      <nav
        className="flex flex-wrap gap-2"
        role="tablist"
        aria-label="Prospects views"
      >
        {TABS.filter(([id]) => id !== "fix" || malformed.length).map(
          ([id, text]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              onClick={() => setTab(id)}
              className={`rounded-full border px-3 py-1 text-[11px] font-semibold ${tab === id ? "border-transparent bg-[var(--color-text-primary,#1c1c1c)] text-white dark:bg-white dark:text-black" : "border-[var(--color-border,#e1e3e1)] dark:border-[var(--color-border,#262626)]"}`}
            >
              {text}
            </button>
          )
        )}
        {!canEdit && <span className={pill}>View only</span>}
      </nav>

      {tab === "overview" && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Count
              title="Leads"
              value={summary.total}
              onClick={() => setTab("leads")}
            />
            <Count
              title="Needs review"
              value={summary.needsReview}
              onClick={() => setTab("review")}
            />
            <Count
              title="Follow-ups due"
              value={summary.followUpsDue}
              onClick={() => setTab("followups")}
            />
            <Count
              title="Do not contact"
              value={dncCount}
              onClick={() => setTab("leads")}
            />
          </div>
          <div className="grid gap-3 md:grid-cols-3">
            <Breakdown title="By status" counts={summary.byStatus} />
            <Breakdown title="By category" counts={summary.byCategory} />
            <Breakdown title="By city" counts={summary.byCity} />
          </div>
          {summary.malformed > 0 && (
            <p className={errorBox}>
              {summary.malformed} rows in the Leads tab don&apos;t match its
              columns and are left out. See &quot;Needs layout fix&quot;.
            </p>
          )}
        </div>
      )}

      {["leads", "followups", "review"].includes(tab) && (
        <>
          <div
            className={`${card} grid gap-3 p-4 md:grid-cols-[1fr_repeat(4,10rem)]`}
          >
            <label className="relative block">
              <span className="sr-only">Search</span>
              <Search className="pointer-events-none absolute top-3.5 left-3 h-4 w-4 opacity-50" />
              <input
                className={`${input} pl-9`}
                placeholder="Search name, ID, phone, email, city"
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
            </label>
            {Object.keys(filters).map((k) => (
              <label key={k} className="block">
                <span className="sr-only">{k}</span>
                <select
                  className={input}
                  value={filters[k]}
                  onChange={(e) =>
                    setFilters({ ...filters, [k]: e.target.value })
                  }
                >
                  <option value="">All: {k}</option>
                  {values(k).map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </select>
              </label>
            ))}
          </div>
          <p className={muted}>
            {shown.length} lead{shown.length === 1 ? "" : "s"}
            {shown.length > 500 ? " (first 500 shown; narrow the filters)" : ""}
          </p>
          {table(shown)}
        </>
      )}

      {tab === "outreach" && (
        <div className={`overflow-x-auto ${card}`}>
          {outreach.length === 0 ? (
            <p className={`p-8 text-center ${muted}`}>
              No outreach logged yet.
            </p>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className={tableHead}>
                <tr>
                  {[
                    "Date",
                    "Business",
                    "Channel",
                    "Agent",
                    "Outcome",
                    "Notes",
                    "Next follow-up",
                    "Logged by",
                  ].map((h) => (
                    <th key={h} className="p-3 font-semibold">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className={tableBody}>
                {outreach.map((r, i) => (
                  <tr key={i} className="align-top">
                    <td className="p-3 whitespace-nowrap">{r.Date}</td>
                    <td className="p-3">
                      {r.Business}
                      <div className={muted}>{r["Lead ID"]}</div>
                    </td>
                    <td className="p-3">{r.Channel}</td>
                    <td className="p-3">{r.Agent}</td>
                    <td className="p-3">{r.Outcome}</td>
                    <td className="max-w-xs p-3 whitespace-pre-line">
                      {r.Notes}
                    </td>
                    <td className="p-3">{r["Next follow-up date"]}</td>
                    <td className="p-3">{r["Logged By"]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {tab === "fix" && (
        <div className={`${card} p-4 text-xs`}>
          <p className="mb-3">
            These rows have a value in Lead ID but no Business Name, so their
            data sits under the wrong headers. Fix them in the Google Sheet
            (move each value to its column); the portal won&apos;t guess.
          </p>
          <ul className="space-y-1">
            {malformed.map((l) => (
              <li key={l._row}>
                Row {l._row}: {l["Lead ID"]}
              </li>
            ))}
          </ul>
        </div>
      )}

      {open && (
        <LeadPanel
          lead={open}
          headers={headers}
          groups={groups}
          lists={lists}
          canEdit={canEdit}
          onClose={() => setOpen(null)}
          onSaved={onSaved}
        />
      )}
    </div>
  );
}
