import "server-only";
import { randomBytes } from "node:crypto";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

export class SlotTakenError extends Error {
  constructor() {
    super("That time was just booked by someone else.");
    this.name = "SlotTakenError";
  }
}

/** 32 random bytes, URL-safe: the secret in reschedule / cancel links. */
export const newToken = () => randomBytes(32).toString("base64url");

const db = (client) => client || getSupabaseAdmin();
const isUnique = (e, name) =>
  e?.code === "23505" && String(e.message).includes(name);

/**
 * Saves a confirmed booking. A repeated submit with the same idem_key
 * returns the first booking; a slot already taken throws SlotTakenError.
 */
export async function createBooking(input, client) {
  const row = { ...input, token: newToken(), status: "confirmed" };
  const { data, error } = await db(client)
    .from("bookings")
    .insert(row)
    .select()
    .single();
  if (!error) return data;
  if (isUnique(error, "idem_key")) {
    const { data: first } = await db(client)
      .from("bookings")
      .select("*")
      .eq("idem_key", input.idem_key)
      .maybeSingle();
    if (first) return first;
  }
  if (isUnique(error, "one_per_slot")) throw new SlotTakenError();
  throw new Error(error.message || "Could not save the booking");
}

export async function findByToken(token, client) {
  if (typeof token !== "string" || token.length < 40) return null;
  const { data } = await db(client)
    .from("bookings")
    .select("*")
    .eq("token", token)
    .maybeSingle();
  return data || null;
}

export async function updateBooking(id, patch, client) {
  const { data, error } = await db(client)
    .from("bookings")
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select()
    .single();
  if (isUnique(error, "one_per_slot")) throw new SlotTakenError();
  if (error) throw new Error(error.message || "Could not update the booking");
  return data;
}

/** Confirmed bookings overlapping a range, as busy time. */
export async function bookedBusy(fromIso, toIso, client) {
  const { data } = await db(client)
    .from("bookings")
    .select("start_at,end_at")
    .eq("status", "confirmed")
    .lt("start_at", toIso)
    .gt("end_at", fromIso);
  return (data || []).map((b) => ({ start: b.start_at, end: b.end_at }));
}

export async function getSetting(key, client) {
  const { data } = await db(client)
    .from("booking_settings")
    .select("value")
    .eq("key", key)
    .maybeSingle();
  return data?.value ?? null;
}

export async function setSetting(key, value, client) {
  const { error } = await db(client)
    .from("booking_settings")
    .upsert({ key, value, updated_at: new Date().toISOString() });
  if (error) throw new Error(error.message);
}

export async function findById(id, client) {
  if (typeof id !== "string" || id.length < 30) return null;
  const { data } = await db(client)
    .from("bookings")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  return data || null;
}
