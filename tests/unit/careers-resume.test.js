import { describe, it, expect } from "vitest";
import { PDFDocument, StandardFonts } from "pdf-lib";
import { detectResumeType, compressResume } from "@/lib/careers/resume";

async function samplePdf() {
  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  for (let p = 0; p < 3; p++) {
    const page = pdf.addPage();
    for (let i = 0; i < 40; i++)
      page.drawText(`Experience line ${i} on page ${p}`, {
        x: 40,
        y: 780 - i * 18,
        size: 11,
        font,
      });
  }
  return Buffer.from(await pdf.save({ useObjectStreams: false }));
}

describe("resume files", () => {
  it("recognises PDF and Word files by their content", async () => {
    expect(detectResumeType(await samplePdf(), "cv.pdf")?.ext).toBe("pdf");
    const docx = Buffer.concat([
      Buffer.from([0x50, 0x4b, 0x03, 0x04]),
      Buffer.from("....[Content_Types].xml word/document.xml"),
    ]);
    expect(detectResumeType(docx, "cv.docx")?.ext).toBe("docx");
    const doc = Buffer.from([
      0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1, 0, 0,
    ]);
    expect(detectResumeType(doc, "cv.doc")?.ext).toBe("doc");
  });

  it("refuses renamed files and other zips", () => {
    expect(
      detectResumeType(Buffer.from("MZ\x90\x00 this is a program"), "cv.pdf")
    ).toBeNull();
    expect(
      detectResumeType(
        Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0]),
        "cv.pdf"
      )
    ).toBeNull();
    const zip = Buffer.concat([
      Buffer.from([0x50, 0x4b, 0x03, 0x04]),
      Buffer.from("....malware.exe"),
    ]);
    expect(detectResumeType(zip, "cv.docx")).toBeNull();
    // An Excel or other OLE file named .xls is not a .doc
    expect(
      detectResumeType(
        Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1, 0]),
        "x.xls"
      )
    ).toBeNull();
  });

  it("makes PDFs smaller and keeps them readable", async () => {
    const original = await samplePdf();
    const out = await compressResume(original, { ext: "pdf" });
    expect(out.length).toBeLessThan(original.length);
    const reread = await PDFDocument.load(out);
    expect(reread.getPageCount()).toBe(3);
  });

  it("keeps the original when a PDF can't be read, and leaves Word files alone", async () => {
    const broken = Buffer.from("%PDF-1.4 not really a pdf");
    expect(await compressResume(broken, { ext: "pdf" })).toBe(broken);
    const docx = Buffer.from("PK\x03\x04 word/");
    expect(await compressResume(docx, { ext: "docx" })).toBe(docx);
  });
});
