import { NextResponse } from "next/server";
import { checkRateLimit } from "@/lib/ai/ratelimit";
import {
  reportSchema,
  makeReference,
  detectEvidenceType,
  MAX_EVIDENCE_BYTES,
  SECURITY_EMAIL,
} from "@/lib/security/report";
import { isKnownAsset } from "@/lib/security/assets";
import {
  isReportStoreConfigured,
  saveReport,
  notifyReport,
} from "@/lib/security/store";
import {
  isStorageConfigured,
  uploadPrivateFile,
} from "@/lib/careers/cloudinary";

export const runtime = "nodejs";
export const maxDuration = 30;

const EVIDENCE_FOLDER = "wefik/security/evidence";
const FIELDS = Object.keys(reportSchema.shape);
const LABELS = {
  email: "Email",
  asset: "Product or service",
  profileUrl: "Profile link",
  assetUrl: "Affected URL",
  vulnType: "Vulnerability type",
  severity: "Severity",
  title: "Short title",
  description: "Description",
  steps: "Steps to reproduce",
  impact: "Impact",
  pocUrl: "Proof-of-concept link",
  disclosure: "Has anyone else seen this?",
  agreePolicy: "Confirmations",
  agreeConduct: "Confirmations",
  agreeConfidential: "Confirmations",
};
const fail = (status, error) =>
  NextResponse.json({ success: false, error }, { status });

function allowedOrigin(req) {
  const origin = req.headers.get("origin");
  if (!origin) return true;
  try {
    const { hostname } = new URL(origin);
    return (
      hostname === "localhost" ||
      hostname === "127.0.0.1" ||
      hostname === "wefik.in" ||
      hostname.endsWith(".wefik.in")
    );
  } catch {
    return false;
  }
}

/**
 * POST multipart/form-data from wefik.in/security: the report fields and an
 * optional "evidence" file (PDF, PNG, JPG or plain text, up to 4 MB).
 * "company" is a spam trap people never see.
 */
export async function POST(request) {
  if (!allowedOrigin(request)) return fail(403, "Invalid origin.");

  let form;
  try {
    form = await request.formData();
  } catch {
    return fail(400, "The form could not be read. Please try again.");
  }
  if (String(form.get("company") ?? "").trim())
    return NextResponse.json({ success: true, reference: makeReference() });

  const raw = Object.fromEntries(
    FIELDS.map((k) => [k, typeof form.get(k) === "string" ? form.get(k) : ""])
  );
  const parsed = reportSchema.safeParse(raw);
  if (!parsed.success) {
    const field = parsed.error.issues[0]?.path?.[0];
    return fail(
      400,
      field
        ? `Please check "${LABELS[field] || field}" and try again.`
        : "Please check the form and try again."
    );
  }
  const fields = parsed.data;
  if (!isKnownAsset(fields.asset))
    return fail(400, "Please choose the affected product from the list.");

  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const limit = await checkRateLimit("security-report", ip);
  if (!limit.success)
    return fail(429, "Too many reports at once. Please wait a minute.");

  if (!isReportStoreConfigured())
    return fail(
      503,
      `The form is paused for a moment. Please email your report to ${SECURITY_EMAIL}.`
    );

  const reference = makeReference();
  let evidence = null;
  let evidenceNote = null;
  const file = form.get("evidence");
  if (file && typeof file === "object" && file.size > 0) {
    if (file.size > MAX_EVIDENCE_BYTES)
      return fail(400, "The evidence file is larger than 4 MB.");
    const buf = Buffer.from(await file.arrayBuffer());
    const type = detectEvidenceType(buf);
    if (!type)
      return fail(400, "Evidence must be a PDF, PNG, JPG or plain-text file.");
    if (isStorageConfigured()) {
      try {
        const up = await uploadPrivateFile(
          buf,
          type,
          EVIDENCE_FOLDER,
          "evidence"
        );
        evidence = {
          fileName: String(file.name || `evidence.${type.ext}`).slice(0, 150),
          format: type.ext,
          bytes: up.bytes,
          publicId: up.publicId,
        };
        evidenceNote = `Evidence file stored privately: ${evidence.fileName} (Cloudinary ${up.publicId})`;
      } catch (e) {
        console.error("[security] evidence upload failed:", e.message);
        evidenceNote =
          "The reporter attached a file, but it could not be stored.";
      }
    }
  }

  try {
    await saveReport(fields, reference, evidence);
  } catch (e) {
    console.error("[security] save failed:", e.message);
    return fail(
      500,
      `We couldn't save your report. Please email it to ${SECURITY_EMAIL}.`
    );
  }
  await notifyReport(fields, reference, evidenceNote);
  return NextResponse.json({ success: true, reference });
}
