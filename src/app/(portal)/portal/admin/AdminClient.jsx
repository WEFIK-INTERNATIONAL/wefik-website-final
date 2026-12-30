"use client";

import React, { useMemo, useState } from "react";
import { useReason } from "../ReasonDialog";
import Link from "next/link";
import {
  UsersThree as Users,
  ClockCounterClockwise as History,
  CheckCircle,
  WarningCircle as AlertCircle,
  UserPlus,
  AppWindow,
  Copy,
  Key as KeyRound,
  X,
} from "@phosphor-icons/react";
import {
  ROLES,
  ROLE_LABELS,
  SUPER_ADMIN_EMAIL,
  assignableRoles,
  canModifyRole,
  canManageAccount,
  canResetPassword,
  canGrantPermission,
  hasPermission,
  PERMISSIONS,
} from "@/lib/auth/rbac";
import { categoriesFor } from "@/lib/documents/model";
import {
  card,
  label,
  input,
  muted,
  primaryButton,
  secondaryButton,
  errorBox,
  okBox,
  tableHead,
  tableBody,
  sendJson,
} from "../../ui";

const smallButton = secondaryButton.replace("px-4 py-2", "px-2.5 py-1.5");
const select = input.replace("py-3", "py-2.5");

const dateFmt = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Kolkata",
});

const ACTION_LABELS = {
  signed_in: "Signed in",
  password_changed: "Changed their password",
  password_reset: "Reset a password",
  account_created: "Created an account",
  account_suspended: "Suspended an account",
  account_activated: "Reactivated an account",
  role_updated: "Changed a role",
  app_added: "Added an app",
  app_updated: "Edited an app",
  app_removed: "Removed an app",
};

/** Shown once after an account is created or a password is reset. */
function TempPasswordNotice({ notice, onClose }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(notice.password);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };
  return (
    <div
      role="status"
      className={`space-y-3 p-5 ${card} border-amber-300 dark:border-amber-500/40`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-bold">
            Temporary password for {notice.name}
          </p>
          <p className={muted}>{notice.email}</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className={smallButton}
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <code className="rounded-lg bg-[var(--color-bg-secondary,#edefec)] px-3 py-2 font-mono text-sm tracking-wider dark:bg-[var(--color-bg-secondary,#161616)]">
          {notice.password}
        </code>
        <button type="button" onClick={copy} className={smallButton}>
          <Copy className="h-3.5 w-3.5" />
          <span>{copied ? "Copied" : "Copy"}</span>
        </button>
      </div>
      <p className={muted}>
        This is shown only once. Send it to them on WhatsApp or tell them in
        person. They must choose their own password the first time they sign in.
      </p>
    </div>
  );
}

function PeopleTab({
  currentUser,
  users,
  setUsers,
  flash,
  setNotice,
  overrides,
  setOverrides,
}) {
  const [reasonDialog, askReason] = useReason();
  const roles = assignableRoles(currentUser.role);
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    role: ROLES.EMPLOYEE,
  });
  const [busy, setBusy] = useState("");

  const create = async (e) => {
    e.preventDefault();
    setBusy("create");
    const { ok, data } = await sendJson("/api/admin/accounts", "POST", form);
    setBusy("");
    if (!ok) return flash(data.error || "Could not create the account.", true);
    setUsers((prev) => [data.user, ...prev]);
    setNotice({
      name: data.user.full_name,
      email: data.user.email,
      password: data.tempPassword,
    });
    setForm({ fullName: "", email: "", role: ROLES.EMPLOYEE });
  };

  const changeRole = async (u, newRole) => {
    const reason = await askReason({
      title: `Change ${u.full_name}'s role to ${ROLE_LABELS[newRole]}?`,
      detail: "Their access changes as soon as you confirm.",
      confirm: "Change role",
    });
    if (!reason) return;
    setBusy(u.id);
    const { ok, data } = await sendJson("/api/admin/users", "POST", {
      targetUserId: u.id,
      newRole,
      reason,
    });
    setBusy("");
    if (!ok) return flash(data.error || "Could not change the role.", true);
    setUsers((prev) =>
      prev.map((x) => (x.id === u.id ? { ...x, role: newRole } : x))
    );
    flash(`${u.full_name} is now ${ROLE_LABELS[newRole]}.`);
  };

  // Per-person access on top of the role: default, granted or removed.
  const ACCESS = {
    [PERMISSIONS.PROSPECTS_EDIT]: {
      name: "Lead Sheet editing",
      on: "Can edit",
      off: "View only",
    },
    [PERMISSIONS.CAREERS_DELETE]: {
      name: "deleting candidates",
      on: "Can delete",
      off: "Can't delete",
    },
    [PERMISSIONS.DOCUMENTS]: {
      name: "Documents access",
      on: "All documents",
      off: "No access",
      // HR's role covers people documents only; a grant opens every kind.
      onByRole: (role) =>
        categoriesFor(role).length === 1 ? "People documents" : "All documents",
    },
  };
  const setAccess = async (u, permission, state) => {
    const meta = ACCESS[permission];
    const reason = await askReason({
      title:
        state === "grant"
          ? `Allow ${meta.name} for ${u.full_name}?`
          : state === "revoke"
            ? `Remove ${meta.name} for ${u.full_name}?`
            : `Reset ${u.full_name}'s ${meta.name} to their role's default?`,
      confirm: "Save",
    });
    if (!reason) return;
    setBusy(u.id);
    const { ok, data } = await sendJson("/api/admin/permissions", "PUT", {
      userId: u.id,
      permission,
      state,
      reason,
    });
    setBusy("");
    if (!ok) return flash(data.error || "Could not change access.", true);
    setOverrides((prev) => {
      const next = { ...prev };
      const k = `${u.id}:${permission}`;
      if (state === "default") delete next[k];
      else next[k] = state === "grant";
      return next;
    });
    flash(`${u.full_name}: ${meta.name} updated.`);
  };

  const accessControl = (u, permission) => {
    const meta = ACCESS[permission];
    const o = overrides[`${u.id}:${permission}`];
    const has = hasPermission(
      u.role,
      permission,
      o === true ? [permission] : [],
      o === false ? [permission] : []
    );
    const byRole = hasPermission(u.role, permission);
    const roleOn = meta.onByRole?.(u.role) ?? meta.on;
    if (
      !canGrantPermission(
        currentUser.id,
        currentUser.role,
        u.id,
        u.role,
        permission
      )
    ) {
      return (
        <span className="font-semibold">
          {has ? (o === true ? meta.on : roleOn) : meta.off}
        </span>
      );
    }
    return (
      <select
        aria-label={`${meta.name} for ${u.full_name}`}
        value={o === undefined ? "default" : o ? "grant" : "revoke"}
        disabled={busy === u.id}
        onChange={(e) => setAccess(u, permission, e.target.value)}
        className={select}
      >
        <option value="default">
          {byRole ? `${roleOn} (role)` : `${meta.off} (role)`}
        </option>
        {(!byRole || roleOn !== meta.on) && (
          <option value="grant">{meta.on}</option>
        )}
        {byRole && <option value="revoke">{meta.off}</option>}
      </select>
    );
  };

  const act = async (u, action) => {
    const question = {
      reset_password: `Reset ${u.full_name}'s password? Their current password stops working now.`,
      suspend: `Suspend ${u.full_name}? They are signed out and can't sign in until reactivated.`,
      activate: `Reactivate ${u.full_name}?`,
    }[action];
    const reason = await askReason({
      title: question,
      confirm: {
        reset_password: "Reset password",
        suspend: "Suspend",
        activate: "Reactivate",
      }[action],
      danger: action !== "activate",
    });
    if (!reason) return;
    setBusy(u.id);
    const { ok, data } = await sendJson("/api/admin/accounts", "PATCH", {
      targetUserId: u.id,
      action,
      reason,
    });
    setBusy("");
    if (!ok) return flash(data.error || "Could not update the account.", true);
    if (action === "reset_password") {
      setUsers((prev) =>
        prev.map((x) =>
          x.id === u.id ? { ...x, must_change_password: true } : x
        )
      );
      setNotice({
        name: u.full_name,
        email: u.email,
        password: data.tempPassword,
      });
    } else {
      setUsers((prev) =>
        prev.map((x) => (x.id === u.id ? { ...x, status: data.status } : x))
      );
      flash(
        action === "suspend"
          ? `${u.full_name} is suspended.`
          : `${u.full_name} is active again.`
      );
    }
  };

  return (
    <div className="space-y-6">
      {reasonDialog}
      <form
        onSubmit={create}
        className={`grid gap-4 p-5 sm:grid-cols-[1fr_1fr_12rem_auto] sm:items-end ${card}`}
      >
        <div>
          <label htmlFor="new-name" className={label}>
            Full name
          </label>
          <input
            id="new-name"
            required
            minLength={2}
            maxLength={80}
            value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            className={input}
          />
        </div>
        <div>
          <label htmlFor="new-email" className={label}>
            WEFIK email
          </label>
          <input
            id="new-email"
            type="email"
            required
            placeholder="name@wefik.in"
            pattern=".+@wefik\.in"
            title="A @wefik.in address"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className={input}
          />
        </div>
        <div>
          <label htmlFor="new-role" className={label}>
            Role
          </label>
          <select
            id="new-role"
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
            className={select}
          >
            {roles
              .filter((r) => r !== ROLES.SUPER_ADMIN)
              .map((r) => (
                <option key={r} value={r}>
                  {ROLE_LABELS[r]}
                </option>
              ))}
          </select>
        </div>
        <button
          type="submit"
          disabled={busy === "create"}
          className={primaryButton}
        >
          <UserPlus className="h-4 w-4" />
          <span>{busy === "create" ? "Creating..." : "Add person"}</span>
        </button>
      </form>

      <div className={`overflow-hidden ${card}`}>
        {users.length === 0 ? (
          <p className={`p-8 text-center ${muted}`}>No accounts yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className={tableHead}>
                <tr>
                  <th className="p-4 font-semibold">Person</th>
                  <th className="p-4 font-semibold">Role</th>
                  <th className="p-4 font-semibold">Status</th>
                  <th className="p-4 font-semibold">Extra access</th>
                  <th className="p-4 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className={tableBody}>
                {users.map((u) => {
                  const isSelf = u.id === currentUser.id;
                  const roleEditable = canModifyRole(
                    currentUser.id,
                    currentUser.role,
                    u.id,
                    u.role,
                    u.role
                  );
                  const options = [...new Set([u.role, ...roles])].filter(
                    (r) =>
                      r !== ROLES.SUPER_ADMIN || u.email === SUPER_ADMIN_EMAIL
                  );
                  const manageable =
                    canManageAccount(
                      currentUser.id,
                      currentUser.role,
                      u.id,
                      u.role
                    ) && u.email !== SUPER_ADMIN_EMAIL;
                  const resettable = canResetPassword(
                    currentUser.id,
                    currentUser.role,
                    u.id
                  );
                  return (
                    <tr
                      key={u.id}
                      className={u.status === "suspended" ? "opacity-60" : ""}
                    >
                      <td className="p-4">
                        <div className="font-semibold">
                          {u.full_name}
                          {isSelf && (
                            <span className="ml-1 font-mono text-[10px] text-emerald-600">
                              (you)
                            </span>
                          )}
                        </div>
                        <div className={muted}>{u.email}</div>
                      </td>
                      <td className="p-4">
                        {roleEditable ? (
                          <select
                            aria-label={`Role for ${u.full_name}`}
                            value={u.role}
                            disabled={busy === u.id}
                            onChange={(e) => changeRole(u, e.target.value)}
                            className={select}
                          >
                            {options.map((r) => (
                              <option key={r} value={r}>
                                {ROLE_LABELS[r] || r}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span className="font-semibold">
                            {ROLE_LABELS[u.role] || u.role}
                          </span>
                        )}
                      </td>
                      <td className="p-4">
                        <span
                          className={`inline-block rounded px-2 py-0.5 text-[10px] font-semibold uppercase ${
                            u.status === "active"
                              ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                              : "bg-red-500/10 text-red-600 dark:text-red-400"
                          }`}
                        >
                          {u.status}
                        </span>
                        {u.must_change_password && u.status === "active" && (
                          <div className={`mt-1 ${muted}`}>
                            Temporary password
                          </div>
                        )}
                      </td>
                      <td className="p-4">
                        <div className="space-y-2">
                          <div>
                            <div className={`mb-1 ${muted}`}>Lead Sheet</div>
                            {accessControl(u, PERMISSIONS.PROSPECTS_EDIT)}
                          </div>
                          <div>
                            <div className={`mb-1 ${muted}`}>Documents</div>
                            {accessControl(u, PERMISSIONS.DOCUMENTS)}
                          </div>
                          {hasPermission(u.role, PERMISSIONS.CAREERS_READ) && (
                            <div>
                              <div className={`mb-1 ${muted}`}>
                                Delete candidates
                              </div>
                              {accessControl(u, PERMISSIONS.CAREERS_DELETE)}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex flex-wrap gap-2">
                          {resettable && (
                            <button
                              type="button"
                              disabled={busy === u.id}
                              onClick={() => act(u, "reset_password")}
                              className={smallButton}
                            >
                              <KeyRound className="h-3.5 w-3.5" />
                              <span>Reset password</span>
                            </button>
                          )}
                          {manageable && (
                            <button
                              type="button"
                              disabled={busy === u.id}
                              onClick={() =>
                                act(
                                  u,
                                  u.status === "suspended"
                                    ? "activate"
                                    : "suspend"
                                )
                              }
                              className={smallButton}
                            >
                              <span>
                                {u.status === "suspended"
                                  ? "Reactivate"
                                  : "Suspend"}
                              </span>
                            </button>
                          )}
                          {!resettable && !manageable && (
                            <span className={muted}>—</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
      {currentUser.role !== ROLES.SUPER_ADMIN && (
        <p className={muted}>Only {SUPER_ADMIN_EMAIL} can reset passwords.</p>
      )}
    </div>
  );
}

const EMPTY_APP = {
  id: null,
  name: "",
  url: "",
  description: "",
  allowedRoles: [],
  sort: 0,
};

function AppsTab({ apps, setApps, flash }) {
  const [reasonDialog, askReason] = useReason();
  const [form, setForm] = useState(EMPTY_APP);
  const [busy, setBusy] = useState(false);
  const staffRoles = Object.values(ROLES);

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    const payload = { ...form, sort: Number.parseInt(form.sort, 10) || 0 };
    const { ok, data } = await sendJson(
      "/api/admin/apps",
      form.id ? "PATCH" : "POST",
      payload
    );
    setBusy(false);
    if (!ok) return flash(data.error || "Could not save the app.", true);
    setApps((prev) => {
      const rest = prev.filter((a) => a.id !== data.app.id);
      return [...rest, data.app].sort(
        (a, b) => a.sort - b.sort || a.name.localeCompare(b.name)
      );
    });
    flash(form.id ? `${data.app.name} saved.` : `${data.app.name} added.`);
    setForm(EMPTY_APP);
  };

  const remove = async (app) => {
    const reason = await askReason({
      title: `Remove ${app.name} from everyone's launcher?`,
      confirm: "Remove",
      danger: true,
    });
    if (!reason) return;
    const { ok, data } = await sendJson("/api/admin/apps", "DELETE", {
      id: app.id,
      reason,
    });
    if (!ok) return flash(data.error || "Could not remove the app.", true);
    setApps((prev) => prev.filter((a) => a.id !== app.id));
    flash(`${app.name} removed.`);
  };

  const toggleRole = (r) =>
    setForm((f) => ({
      ...f,
      allowedRoles: f.allowedRoles.includes(r)
        ? f.allowedRoles.filter((x) => x !== r)
        : [...f.allowedRoles, r],
    }));

  return (
    <div className="space-y-6">
      {reasonDialog}
      <form onSubmit={save} className={`space-y-4 p-5 ${card}`}>
        <h2 className="text-sm font-bold">
          {form.id ? `Edit ${form.name}` : "Add an app"}
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="app-name" className={label}>
              Name
            </label>
            <input
              id="app-name"
              required
              maxLength={60}
              placeholder="WEFIK HRMS"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className={input}
            />
          </div>
          <div>
            <label htmlFor="app-url" className={label}>
              Web address
            </label>
            <input
              id="app-url"
              type="url"
              required
              pattern="https://.+"
              title="Starts with https://"
              placeholder="https://"
              value={form.url}
              onChange={(e) => setForm({ ...form, url: e.target.value })}
              className={input}
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="app-desc" className={label}>
              Short description (optional)
            </label>
            <input
              id="app-desc"
              maxLength={160}
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              className={input}
            />
          </div>
        </div>
        <fieldset>
          <legend className={label}>
            Who sees it (leave all unticked for everyone)
          </legend>
          <div className="flex flex-wrap gap-x-4 gap-y-2">
            {staffRoles.map((r) => (
              <label
                key={r}
                className="inline-flex items-center gap-1.5 text-xs"
              >
                <input
                  type="checkbox"
                  checked={form.allowedRoles.includes(r)}
                  onChange={() => toggleRole(r)}
                />
                {ROLE_LABELS[r]}
              </label>
            ))}
          </div>
        </fieldset>
        <div className="flex flex-wrap items-end gap-3">
          <div className="w-28">
            <label htmlFor="app-sort" className={label}>
              Order
            </label>
            <input
              id="app-sort"
              type="number"
              min={-999}
              max={999}
              value={form.sort}
              onChange={(e) => setForm({ ...form, sort: e.target.value })}
              className={input}
            />
          </div>
          <button type="submit" disabled={busy} className={primaryButton}>
            <AppWindow className="h-4 w-4" />
            <span>{busy ? "Saving..." : form.id ? "Save app" : "Add app"}</span>
          </button>
          {form.id && (
            <button
              type="button"
              onClick={() => setForm(EMPTY_APP)}
              className={secondaryButton}
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className={`overflow-hidden ${card}`}>
        {apps.length === 0 ? (
          <p className={`p-8 text-center ${muted}`}>
            No apps yet. Add WEFIK HRMS, the leads sheet and the other WEFIK
            apps above.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className={tableHead}>
                <tr>
                  <th className="p-4 font-semibold">App</th>
                  <th className="p-4 font-semibold">Who sees it</th>
                  <th className="p-4 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className={tableBody}>
                {apps.map((app) => (
                  <tr key={app.id}>
                    <td className="p-4">
                      <div className="font-semibold">{app.name}</div>
                      <a
                        href={app.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`break-all underline ${muted}`}
                      >
                        {app.url}
                      </a>
                    </td>
                    <td className="p-4">
                      {app.allowed_roles.length === 0
                        ? "Everyone"
                        : app.allowed_roles
                            .map((r) => ROLE_LABELS[r] || r)
                            .join(", ")}
                    </td>
                    <td className="p-4">
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          className={smallButton}
                          onClick={() =>
                            setForm({
                              id: app.id,
                              name: app.name,
                              url: app.url,
                              description: app.description || "",
                              allowedRoles: app.allowed_roles,
                              sort: app.sort,
                            })
                          }
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className={smallButton}
                          onClick={() => remove(app)}
                        >
                          Remove
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function AuditTab() {
  return (
    <div className={`flex flex-col items-start gap-3 p-6 ${card}`}>
      <h2 className="text-sm font-bold">Activity moved to its own page</h2>
      <p className={muted}>
        Every action in the workspace, with who, when and why, is on the
        Activity page. Admins also decide there who may see whose activity.
      </p>
      <div className="flex flex-wrap gap-2">
        <Link href="/portal/activity?tab=team" className={secondaryButton}>
          Team activity
        </Link>
        <Link href="/portal/activity?tab=access" className={secondaryButton}>
          Who can see what
        </Link>
      </div>
    </div>
  );
}

const TABS = [
  { id: "people", label: "People", icon: Users },
  { id: "apps", label: "Apps", icon: AppWindow },
  { id: "audit", label: "Activity", icon: History },
];

export default function AdminClient({
  currentUser,
  initialUsers = [],
  initialApps = [],
  initialAuditLogs = [],
  initialTab = "people",
  initialOverrides = {},
}) {
  const [overrides, setOverrides] = useState(initialOverrides);
  const [users, setUsers] = useState(initialUsers);
  const [apps, setApps] = useState(initialApps);
  const [tab, setTab] = useState(initialTab);
  const [message, setMessage] = useState(null);
  const [notice, setNotice] = useState(null);

  const flash = (text, isError = false) => {
    setMessage({ text, isError });
    if (!isError) setTimeout(() => setMessage(null), 4000);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[22px] font-semibold tracking-tight sm:text-2xl">
          People and apps
        </h1>
        <p className={muted}>Accounts, the app launcher and the audit log.</p>
      </div>

      {message && (
        <div
          role={message.isError ? "alert" : "status"}
          className={message.isError ? errorBox : okBox}
        >
          {message.isError ? (
            <AlertCircle className="h-4 w-4 shrink-0" />
          ) : (
            <CheckCircle className="h-4 w-4 shrink-0" />
          )}
          <span className="flex-1">{message.text}</span>
          {message.isError && (
            <button
              type="button"
              onClick={() => setMessage(null)}
              aria-label="Dismiss"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      )}

      {notice && (
        <TempPasswordNotice notice={notice} onClose={() => setNotice(null)} />
      )}

      <div
        role="tablist"
        className="flex gap-2 border-b border-[var(--color-border,#e1e3e1)] pb-1 dark:border-[var(--color-border,#1e1e1e)]"
      >
        {TABS.map(({ id, label: text, icon: Icon }) => (
          <button
            key={id}
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
              tab === id
                ? "bg-[var(--color-bg-card,#ffffff)] text-[var(--color-text-primary,#1c1c1c)] shadow-sm dark:bg-[var(--color-bg-card,#141414)] dark:text-white"
                : "text-[var(--color-text-muted,#3b3f3c)] hover:text-current dark:text-[var(--color-text-muted,#c8ccd4)]"
            }`}
          >
            <Icon className="h-4 w-4" />
            <span>
              {text}
              {id === "people"
                ? ` (${users.length})`
                : id === "apps"
                  ? ` (${apps.length})`
                  : ""}
            </span>
          </button>
        ))}
      </div>

      {tab === "people" && (
        <PeopleTab
          currentUser={currentUser}
          users={users}
          setUsers={setUsers}
          flash={flash}
          setNotice={setNotice}
          overrides={overrides}
          setOverrides={setOverrides}
        />
      )}
      {tab === "apps" && (
        <AppsTab apps={apps} setApps={setApps} flash={flash} />
      )}
      {tab === "audit" && <AuditTab />}
    </div>
  );
}
