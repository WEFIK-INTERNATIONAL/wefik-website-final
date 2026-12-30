// Pure rules for the hiring tools: rejection reasons, tags, ratings,
// filtering, retention. No I/O, so every rule is testable.

export const REJECT_REASONS = [
  { value: "not_a_fit", title: "Skills or experience not a fit" },
  { value: "position_filled", title: "Position filled" },
  { value: "stronger_candidates", title: "Went with stronger candidates" },
  { value: "location", title: "Location or availability" },
  { value: "salary", title: "Salary expectations" },
  { value: "no_response", title: "No response from candidate" },
  { value: "incomplete", title: "Incomplete application" },
  { value: "other", title: "Other" },
];
const REASON_VALUES = REJECT_REASONS.map((r) => r.value);
export const reasonTitle = (v) =>
  REJECT_REASONS.find((r) => r.value === v)?.title ?? v;

/** Where a hand-added candidate came from. */
export const CANDIDATE_SOURCES = [
  "LinkedIn",
  "Email",
  "Referral",
  "Walk-in",
  "Job board",
  "Other",
];

export const RETENTION_MONTHS = 12;
export const RETAINED_STATUSES = ["rejected", "withdrawn"];
export const MAX_TAGS = 30;

/** A tag name: 1-30 chars, letters, digits, spaces and - & + . / */
export function cleanTag(v) {
  const s = typeof v === "string" ? v.trim().replace(/\s+/g, " ") : "";
  return s.length >= 1 && s.length <= 30 && /^[\p{L}\p{N} &+./-]+$/u.test(s)
    ? s
    : null;
}

/** The admin-managed tag list, cleaned and de-duplicated (case-insensitive). */
export function cleanTagList(list) {
  if (!Array.isArray(list)) return { error: "Send a list of tags." };
  const out = [];
  for (const t of list) {
    const c = cleanTag(t);
    if (!c)
      return {
        error: `"${String(t).slice(0, 40)}" isn't a valid tag (1-30 letters, numbers, spaces).`,
      };
    if (!out.some((x) => x.toLowerCase() === c.toLowerCase())) out.push(c);
  }
  if (out.length > MAX_TAGS) return { error: `Keep it to ${MAX_TAGS} tags.` };
  return { tags: out };
}

/** Tags for one candidate: only ones on the admin list. */
export function pickTags(tags, allowed) {
  if (!Array.isArray(tags)) return { error: "Send a list of tags." };
  const set = new Set();
  for (const t of tags) {
    const hit = allowed.find(
      (a) => a.toLowerCase() === String(t).trim().toLowerCase()
    );
    if (!hit)
      return { error: `"${String(t).slice(0, 40)}" isn't on the tag list.` };
    set.add(hit);
  }
  return { tags: [...set] };
}

/** Rejection details, or an error. */
export function rejection({ reason, note, email } = {}) {
  if (!REASON_VALUES.includes(reason))
    return { error: "Choose a reason for the rejection." };
  const n = typeof note === "string" ? note.trim() : "";
  if (n.length > 1000)
    return { error: "Keep the note under 1,000 characters." };
  return { reason, note: n, email: email === true };
}

/** A 1-5 star rating. */
export const validScore = (s) => Number.isInteger(s) && s >= 1 && s <= 5;

/** Replaces this reviewer's rating (or removes it with score 0). */
export function applyRating(
  ratings = [],
  { byId, byName, score },
  at = new Date().toISOString()
) {
  const others = ratings.filter((r) => r.byId !== byId);
  return score === 0 ? others : [...others, { byId, by: byName, score, at }];
}

export function averageRating(ratings) {
  if (!ratings?.length) return null;
  return (
    Math.round(
      (ratings.reduce((s, r) => s + r.score, 0) / ratings.length) * 10
    ) / 10
  );
}

/** Client-side filtering of the loaded list. */
export function filterApps(apps, f = {}) {
  const q = (f.q ?? "").trim().toLowerCase();
  return apps.filter((a) => {
    if (!f.archived && a.archived) return false;
    if (f.archived === "only" && !a.archived) return false;
    if (f.job && a.jobSlug !== f.job) return false;
    if (f.status && (a.status ?? "new") !== f.status) return false;
    if (f.tag && !(a.tags ?? []).includes(f.tag)) return false;
    if (f.minRating && (averageRating(a.ratings) ?? 0) < f.minRating)
      return false;
    if (
      q &&
      ![a.fullName, a.email, a.phone, a.jobTitle].some((x) =>
        x?.toLowerCase().includes(q)
      )
    )
      return false;
    return true;
  });
}

/** Whether a candidate is past retention and should be deleted. */
export function isExpired(app, now = new Date()) {
  if (!RETAINED_STATUSES.includes(app.status)) return false;
  const last = Date.parse(app._updatedAt ?? app.appliedAt ?? "");
  if (Number.isNaN(last)) return false;
  const cutoff = new Date(now);
  cutoff.setMonth(cutoff.getMonth() - RETENTION_MONTHS);
  return last < cutoff.getTime();
}

/** What the activity log may keep about a deleted candidate: no personal data. */
export const deletionRecord = (app) => ({
  application_id: app._id,
  job: app.jobTitle,
  status: app.status,
  applied_at: app.appliedAt,
  had_resume: Boolean(app.resume?.publicId),
});

/**
 * One application, with every list field a list and every missing value
 * undefined, so screens never meet a null (Sanity returns null for fields a
 * document doesn't have).
 */
export function normalizeApp(a) {
  const out = Object.fromEntries(
    Object.entries(a ?? {}).filter(([, v]) => v !== null)
  );
  out.tags = Array.isArray(a?.tags)
    ? a.tags.filter((t) => typeof t === "string")
    : [];
  out.ratings = Array.isArray(a?.ratings)
    ? a.ratings.filter((r) => r && Number.isFinite(r.score))
    : [];
  out.history = Array.isArray(a?.history) ? a.history.filter(Boolean) : [];
  out.fullName =
    typeof a?.fullName === "string" && a.fullName.trim()
      ? a.fullName
      : "Unnamed applicant";
  out.jobTitle = typeof a?.jobTitle === "string" ? a.jobTitle : "Unknown role";
  out.status = a?.status || "new";
  out.archived = a?.archived === true;
  return out;
}
