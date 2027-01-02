import { describe, it, expect, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { newToken, createBooking, SlotTakenError } from "@/lib/booking/store";

function fakeDb({ insertError = null, existing = null } = {}) {
  return {
    from: () => ({
      insert: (row) => ({
        select: () => ({
          single: async () =>
            insertError
              ? { data: null, error: insertError }
              : { data: { id: "b1", ...row }, error: null },
        }),
      }),
      select: () => ({
        eq: () => ({
          maybeSingle: async () => ({ data: existing, error: null }),
        }),
      }),
    }),
  };
}

const input = {
  type: "meet",
  start_at: "2027-01-05T06:30:00.000Z",
  end_at: "2027-01-05T07:00:00.000Z",
  guest_name: "A",
  guest_email: "a@x.com",
  idem_key: "k1",
};

describe("booking store", () => {
  it("makes long, unguessable manage tokens", () => {
    const a = newToken();
    expect(a).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(newToken()).not.toBe(a);
  });

  it("saves a booking with a token", async () => {
    const b = await createBooking(input, fakeDb());
    expect(b.id).toBe("b1");
    expect(b.token).toHaveLength(43);
    expect(b.status).toBe("confirmed");
  });

  it("returns the first booking on a repeated submit (same idempotency key)", async () => {
    const db = fakeDb({
      insertError: {
        code: "23505",
        message:
          'duplicate key value violates unique constraint "bookings_idem_key_key"',
      },
      existing: { id: "b0", token: "t0" },
    });
    const b = await createBooking(input, db);
    expect(b.id).toBe("b0");
  });

  it("refuses a slot someone else just took", async () => {
    const db = fakeDb({
      insertError: {
        code: "23505",
        message:
          'duplicate key value violates unique constraint "bookings_one_per_slot"',
      },
    });
    await expect(createBooking(input, db)).rejects.toBeInstanceOf(
      SlotTakenError
    );
  });
});
