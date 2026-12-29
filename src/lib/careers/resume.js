import { PDFDocument } from "pdf-lib";

// Resumes are uploaded through a serverless function, whose request body is
// capped at 4.5 MB by the host, so files stay under 4 MB.
export const MAX_RESUME_BYTES = 4 * 1024 * 1024;

const TYPES = {
  pdf: { ext: "pdf", mime: "application/pdf", label: "PDF" },
  docx: {
    ext: "docx",
    mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    label: "Word (.docx)",
  },
  doc: { ext: "doc", mime: "application/msword", label: "Word (.doc)" },
};

const startsWith = (buf, bytes) => bytes.every((b, i) => buf[i] === b);

/**
 * The file's real type from its first bytes, never from its name, so a
 * renamed program or image is refused. Returns a TYPES entry or null.
 */
export function detectResumeType(buf, fileName = "") {
  if (!buf || buf.length < 8) return null;
  if (startsWith(buf, [0x25, 0x50, 0x44, 0x46, 0x2d])) return TYPES.pdf; // %PDF-
  if (startsWith(buf, [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1])) {
    return /\.doc$/i.test(fileName) ? TYPES.doc : null; // old Word only
  }
  if (startsWith(buf, [0x50, 0x4b, 0x03, 0x04])) {
    // A .docx is a zip holding word/document.xml; other zips are refused.
    const head = Buffer.from(
      buf.subarray(0, Math.min(buf.length, 64 * 1024))
    ).toString("latin1");
    return head.includes("word/") ? TYPES.docx : null;
  }
  return null;
}

/**
 * Makes a PDF smaller by rewriting it with compressed object streams and
 * without unused objects. Keeps the original when that is not smaller or
 * the PDF can't be read (encrypted, damaged). Word files are already zip
 * compressed and are kept as they are.
 */
export async function compressResume(buf, type) {
  if (type?.ext !== "pdf") return buf;
  try {
    const pdf = await PDFDocument.load(buf, { updateMetadata: false });
    const out = Buffer.from(
      await pdf.save({ useObjectStreams: true, addDefaultPage: false })
    );
    return out.length < buf.length ? out : buf;
  } catch {
    return buf;
  }
}
