"use client";

import { useEffect, useRef, useState } from "react";
import {
  Plus,
  MagnifyingGlass,
  DownloadSimple,
  UploadSimple,
  CircleNotch,
  QrCode,
  Tag,
} from "@phosphor-icons/react";
import { STATUSES, formatCode } from "@/lib/documents/model";
import {
  card,
  input,
  muted,
  primaryButton,
  secondaryButton,
  errorBox,
  tableHead,
  tableBody,
} from "../../ui";
import { NewDocument, NewType, ImportOld } from "./DocumentForms";
import DocumentDetail from "./DocumentDetail";

const TONE = {
  valid: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  cancelled: "bg-red-500/10 text-red-600 dark:text-red-400",
  review: "bg-amber-500/10 text-amber-800 dark:text-amber-300",
};
const date = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium",
  timeZone: "UTC",
});

export default function DocumentsClient({
  initialTypes,
  initial,
  isAdmin,
  categories,
  domain,
}) {
  const [types, setTypes] = useState(initialTypes);
  const [rows, setRows] = useState(initial.rows);
  const [total, setTotal] = useState(initial.total);
  const [filters, setFilters] = useState({ type: "", status: "", q: "" });
  const [panel, setPanel] = useState(null); // "new" | "type" | "import" | document
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const latest = useRef(0);
  const started = useRef(false);

  const query = (extra) =>
    new URLSearchParams(
      Object.entries({ ...filters, ...extra }).filter(([, v]) => v)
    ).toString();

  const load = async (offset = 0) => {
    const turn = ++latest.current;
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/portal/documents?${query({ offset })}`);
      const data = await res.json();
      if (turn !== latest.current) return;
      if (!res.ok) throw new Error(data.error);
      setRows((prev) => (offset ? [...prev, ...data.rows] : data.rows));
      setTotal(data.total);
    } catch (err) {
      if (turn === latest.current)
        setError(err.message || "Couldn't load the documents.");
    } finally {
      if (turn === latest.current) setLoading(false);
    }
  };

  // Reload shortly after a filter changes or typing stops.
  useEffect(() => {
    if (!started.current) {
      started.current = true;
      return;
    }
    const t = setTimeout(() => load(), 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- load reads the same filters
  }, [filters]);

  const nameOf = (code) => types.find((t) => t.code === code)?.name ?? code;
  const set = (k) => (e) => setFilters((f) => ({ ...f, [k]: e.target.value }));
  const filtered = Boolean(filters.type || filters.status || filters.q);
  const compact = input.replace("py-3", "py-2.5");

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          className={primaryButton}
          onClick={() => setPanel("new")}
        >
          <Plus size={14} weight="bold" aria-hidden="true" /> New document
        </button>
        <a
          className={`${secondaryButton} py-3`}
          href={`/api/portal/documents/export?${query()}`}
        >
          <DownloadSimple size={14} aria-hidden="true" /> Export
        </a>
        {isAdmin && (
          <>
            <button
              type="button"
              className={`${secondaryButton} py-3`}
              onClick={() => setPanel("import")}
            >
              <UploadSimple size={14} aria-hidden="true" /> Import old numbers
            </button>
            <button
              type="button"
              className={`${secondaryButton} py-3`}
              onClick={() => setPanel("type")}
            >
              <Tag size={14} aria-hidden="true" /> Add a type
            </button>
          </>
        )}
      </div>

      <div className="grid gap-2 sm:grid-cols-[1fr_auto_auto]">
        <div className="relative">
          <MagnifyingGlass
            size={14}
            aria-hidden="true"
            className="absolute top-1/2 left-3.5 -translate-y-1/2 opacity-60"
          />
          <input
            type="search"
            aria-label="Search number, name or title"
            placeholder="Search number, name or title"
            className={`${compact} pl-9`}
            value={filters.q}
            onChange={set("q")}
          />
        </div>
        <select
          aria-label="Type"
          className={compact}
          value={filters.type}
          onChange={set("type")}
        >
          <option value="">All types</option>
          {types.map((t) => (
            <option key={t.code} value={t.code}>
              {t.name}
            </option>
          ))}
        </select>
        <select
          aria-label="Status"
          className={compact}
          value={filters.status}
          onChange={set("status")}
        >
          <option value="">Any status</option>
          {Object.entries(STATUSES).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <p role="alert" className={errorBox}>
          {error}
        </p>
      )}

      <div className={`overflow-x-auto ${card}`} aria-busy={loading}>
        <table className="w-full min-w-[760px] text-left text-xs">
          <thead className={tableHead}>
            <tr>
              {["Number", "Code", "Type", "Name", "For", "Date", "Status"].map(
                (h) => (
                  <th key={h} scope="col" className="p-4 font-semibold">
                    {h}
                  </th>
                )
              )}
            </tr>
          </thead>
          <tbody className={tableBody}>
            {rows.map((d) => (
              <tr
                key={d.id}
                className="hover:bg-black/[0.02] dark:hover:bg-white/[0.03]"
              >
                <td className="p-4">
                  <button
                    type="button"
                    onClick={() => setPanel(d)}
                    className="inline-flex items-center gap-1.5 font-mono font-semibold whitespace-nowrap underline decoration-black/20 underline-offset-4 hover:decoration-current dark:decoration-white/30"
                  >
                    <QrCode size={14} aria-hidden="true" /> {d.number}
                  </button>
                </td>
                <td className="p-4 font-mono whitespace-nowrap">
                  {formatCode(d.code) || <span className={muted}>None</span>}
                </td>
                <td className="p-4">{nameOf(d.type_code)}</td>
                <td className="p-4 font-semibold">{d.holder_name}</td>
                <td className="p-4">{d.title}</td>
                <td className="p-4 whitespace-nowrap">
                  {date.format(new Date(d.issued_on))}
                </td>
                <td className="p-4">
                  <span
                    className={`inline-block rounded px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap ${TONE[d.status]}`}
                  >
                    {STATUSES[d.status]}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && !loading && (
          <div className="p-10 text-center">
            <p className="text-sm font-bold">
              {filtered ? "Nothing matches these filters" : "No documents yet"}
            </p>
            <p className={`mt-1 ${muted}`}>
              {filtered
                ? "Try another name or number."
                : "Create the first number, or import the old ones."}
            </p>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between gap-3">
        <p className={muted} role="status">
          {loading ? "Loading…" : `${rows.length} of ${total}`}
        </p>
        {rows.length < total && (
          <button
            type="button"
            className={secondaryButton}
            disabled={loading}
            onClick={() => load(rows.length)}
          >
            {loading && (
              <CircleNotch
                size={14}
                className="animate-spin"
                aria-hidden="true"
              />
            )}{" "}
            Show more
          </button>
        )}
      </div>

      {panel === "new" && (
        <NewDocument
          types={types.filter((t) => t.is_active)}
          onClose={() => setPanel(null)}
          onDone={(doc) => {
            setPanel(doc);
            load();
          }}
        />
      )}
      {panel === "type" && (
        <NewType
          categories={categories}
          onClose={() => setPanel(null)}
          onDone={(t) => {
            setTypes((prev) => [...prev, t]);
            setPanel(null);
          }}
        />
      )}
      {panel === "import" && (
        <ImportOld
          types={types}
          onClose={() => setPanel(null)}
          onDone={() => load()}
        />
      )}
      {panel?.id && (
        <DocumentDetail
          key={panel.id}
          doc={panel}
          typeName={nameOf(panel.type_code)}
          isAdmin={isAdmin}
          domain={domain}
          onClose={() => setPanel(null)}
          onChange={(doc) => {
            setPanel(doc);
            setRows((prev) => prev.map((r) => (r.id === doc.id ? doc : r)));
          }}
        />
      )}
    </div>
  );
}
