import "server-only";
import { createHash } from "node:crypto";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { changeDocument, issueDocument } from "@/lib/documents/store";
import { logActivity } from "@/lib/activity/log";

// The LMS and this site need no shared password. The LMS only names a
// certificate (or a one-time word); this site then asks the LMS itself, at its
// own fixed address, whether that is true, and believes nothing else.
const LMS_API = "https://lms.wefik.in/api/v1/learning";

export async function askLms(path) {
  const res = await fetch(`${LMS_API}/${path}`, {
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(20_000),
  });
  if (!res.ok) throw new Error(`The LMS answered ${res.status}`);
  const body = await res.json();
  return body?.data ?? body;
}

export const CERTIFICATE_CODE = /^WFK-[A-HJKMNP-Z2-9]{4}-[A-HJKMNP-Z2-9]{4}$/;

/** A stable id per certificate, so asking twice gives the same number. */
export function requestKey(code, round) {
  const h = createHash("sha256").update(`lms:${code}:${round}`).digest("hex");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-8${h.slice(17, 20)}-${h.slice(20, 32)}`;
}

const indiaDate = (value) =>
  new Date(value).toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });

const findByKey = async (key) => {
  const { data, error } = await getSupabaseAdmin()
    .from("documents")
    .select("id, number, code, status, cancelled_by, holder_name")
    .eq("request_key", key)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data;
};

const log = (action, summary, doc, reason, request) =>
  logActivity({
    actor: null,
    action,
    category: "documents",
    summary,
    target: { type: "document", id: doc.id, label: doc.number },
    reason,
    request,
  });

/**
 * Brings the register in line with one LMS certificate.
 * Returns { number, code }, { cancelled: true } or null (not a certificate).
 */
export async function syncCertificate(code, request) {
  const cert = await askLms(`verify/${code}`);
  const real = cert?.valid && /^\s*wefik\b/i.test(cert.orgName ?? "");
  if (!real && !cert?.revoked) return null;

  // Each time HR withdraws and restores a certificate, a new round begins.
  for (let round = 0; round < 10; round += 1) {
    const key = requestKey(code, round);
    const doc = await findByKey(key);
    if (!doc) {
      if (!real) return { cancelled: true };
      const saved = await issueDocument(
        {
          type: "CRS",
          holder: String(cert.employeeName).trim().slice(0, 160),
          title: String(cert.courseTitle).trim().slice(0, 200),
          issuedOn: indiaDate(cert.completedAt),
          note: `Issued by WEFIK Learning (${code})`,
          requestKey: key,
        },
        null
      );
      await log(
        "documents.issue",
        `WEFIK Learning issued ${saved.number} to ${saved.holder_name}`,
        saved,
        "Course completed",
        request
      );
      return { number: saved.number, code: saved.code };
    }
    if (doc.status !== "cancelled") {
      if (real) return { number: doc.number, code: doc.code };
      const reason = "Withdrawn by HR in WEFIK Learning";
      await changeDocument(doc.id, ["valid"], {
        status: "cancelled",
        cancelled_at: new Date().toISOString(),
        cancel_reason: reason,
      });
      await log(
        "documents.cancel",
        `Cancelled ${doc.number} (${doc.holder_name})`,
        doc,
        reason,
        request
      );
      return { cancelled: true };
    }
    // Cancelled by a person in the portal: that decision stands.
    if (doc.cancelled_by) return { cancelled: true };
  }
  return { cancelled: true };
}
