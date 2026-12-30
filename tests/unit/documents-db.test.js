import { describe, it, expect, beforeAll } from "vitest";
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";

// Runs the real migration in an in-memory PostgreSQL.
let db;
const key = (n) => `3f1c2b4a-0000-4000-8000-${String(n).padStart(12, "0")}`;
const issue = (n, type = "OFR", date = "2026-12-30") =>
  db
    .query("select * from issue_document($1,$2,$3,$4,$5,null,null,$6)", [
      type,
      `Person ${n}`,
      "Intern",
      date,
      "K7M4QX",
      key(n),
    ])
    .then((r) => r.rows[0]);

beforeAll(async () => {
  db = new PGlite();
  await db.exec(`
    create role anon; create role authenticated; create role service_role;
    create table public.permissions (id text primary key, description text);
    create table public.profiles (id uuid primary key);
  `);
  const sql = readFileSync(
    "supabase/migrations/20261230200000_documents.sql",
    "utf8"
  );
  await db.exec(sql);
  await db.exec(sql); // safe to run twice
}, 60000);

describe("the document register in the database", () => {
  it("counts up separately for each type and year", async () => {
    expect((await issue(1)).number).toBe("WFK-OFR-26-00001");
    expect((await issue(2)).number).toBe("WFK-OFR-26-00002");
    expect((await issue(3, "INT")).number).toBe("WFK-INT-26-00001");
    expect((await issue(4, "OFR", "2027-01-02")).number).toBe(
      "WFK-OFR-27-00001"
    );
  });
  it("fits the 16 characters allowed for invoice numbers", async () => {
    expect((await issue(5, "INV")).number).toHaveLength(16);
  });
  it("uses the financial year for invoices", async () => {
    expect((await issue(6, "INV", "2027-03-31")).number).toBe(
      "WFK-INV-26-00002"
    );
    expect((await issue(7, "INV", "2027-04-01")).number).toBe(
      "WFK-INV-27-00001"
    );
  });
  it("gives the same document back for a double click", async () => {
    const again = await issue(1);
    expect(again.number).toBe("WFK-OFR-26-00001");
    expect((await issue(8)).number).toBe("WFK-OFR-26-00003");
  });
  it("uses up no number when saving fails", async () => {
    await expect(
      db.query(
        "select issue_document('OFR','','Intern','2026-12-30','K7M4QX',null,null,$1)",
        [key(9)]
      )
    ).rejects.toThrow();
    expect((await issue(10)).number).toBe("WFK-OFR-26-00004");
  });
  it("refuses an old number that already exists in another style", async () => {
    const add = (n) =>
      db.query(
        "insert into documents (number, type_code, holder_name, title, issued_on, source) values ($1,'OFR','A','B','2023-11-14','imported')",
        [n]
      );
    await add("WFK/INT/2025/01/C01");
    await expect(add("wfk-int-2025-01-c01")).rejects.toThrow(
      /unique|duplicate/i
    );
  });
  it("can't be edited, deleted, emptied or un-cancelled", async () => {
    const run = (sql) => db.query(sql);
    const one = "where number = 'WFK-OFR-26-00002'";
    await expect(
      run(`update documents set holder_name = 'Someone' ${one}`)
    ).rejects.toThrow(/can't be edited/);
    await expect(
      run(`update documents set number = 'WFK-X' ${one}`)
    ).rejects.toThrow(/can't be edited/);
    await expect(
      run(`update documents set code = 'AAAAAA' ${one}`)
    ).rejects.toThrow(/can't be edited/);
    await expect(run(`delete from documents ${one}`)).rejects.toThrow(
      /can't be deleted/
    );
    await expect(run("truncate documents")).rejects.toThrow(/can't be deleted/);
    await run(
      `update documents set status = 'cancelled', cancelled_at = now(), cancel_reason = 'Typo' ${one}`
    );
    await expect(
      run(`update documents set status = 'valid', cancelled_at = null ${one}`)
    ).rejects.toThrow(/valid again/);
  });
  it("lets a review be settled once", async () => {
    await db.query(
      "insert into documents (number, type_code, holder_name, title, issued_on, source, status) values ('WFK230101032','OFR','A','B','2023-11-14','imported','review')"
    );
    const settle = (name) =>
      db.query(
        "update documents set holder_name = $1, status = 'valid' where number = 'WFK230101032'",
        [name]
      );
    await settle("Right Person");
    await expect(settle("Wrong Person")).rejects.toThrow(/can't be edited/);
  });
  it("is closed to the browser", async () => {
    for (const role of ["anon", "authenticated"]) {
      await db.exec(`set role ${role}`);
      await expect(db.query("select * from documents")).rejects.toThrow(
        /permission denied/
      );
      await expect(
        db.query(
          "select issue_document('OFR','A B','C','2026-12-30','K7M4QX',null,null,$1)",
          [key(99)]
        )
      ).rejects.toThrow(/permission denied/);
      await db.exec("reset role");
    }
  });
});
