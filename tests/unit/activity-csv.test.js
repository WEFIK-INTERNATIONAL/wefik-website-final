import { describe, it, expect } from "vitest";
import { toCsv } from "@/lib/activity/csv";

describe("activity CSV", () => {
  it("quotes cells, escapes quotes and neutralises formulas", () => {
    const csv = toCsv([
      {
        occurred_at: "2026-12-30T10:00:00Z",
        actor_name: 'A "B"',
        summary: "=HYPERLINK(1)",
        details: { a: 1 },
        _level: "full",
      },
    ]);
    const [head, row] = csv.replace("\uFEFF", "").trim().split("\r\n");
    expect(head.startsWith('"When (UTC)","Who"')).toBe(true);
    expect(row).toContain('"A ""B"""');
    expect(row).toContain(`"'=HYPERLINK(1)"`);
    expect(row).toContain('"{""a"":1}"');
  });
  it("leaves hidden fields empty for lower levels", () => {
    const csv = toCsv([{ summary: "x", _level: "summary" }]);
    expect(
      csv
        .trim()
        .split("\r\n")[1]
        .split(",")
        .filter((c) => c === '""').length
    ).toBeGreaterThan(10);
  });
});
