import "server-only";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import {
  requireServerPermission,
  getPermissionOverrides,
} from "@/lib/auth/server";
import { PERMISSIONS } from "@/lib/auth/rbac";
import { categoriesFor, lookupKey, newCode } from "./model";

// Reads and writes the document register with the server's own key. Callers
// check access first with requireDocuments.

const COLUMNS =
  "id, number, code, type_code, holder_name, title, issued_on, status, source, note, created_at, cancelled_at, cancel_reason, creator:profiles!documents_created_by_fkey(full_name)";
const PAGE = 50;

const must = ({ data, error }) => {
  if (error) throw new Error(error.message);
  return data;
};

/** Signed in, allowed to use documents, and which kinds they may see. */
export async function requireDocuments() {
  const check = await requireServerPermission(PERMISSIONS.DOCUMENTS);
  if (!check.authorized) return check;
  const { granted } = await getPermissionOverrides(check.user.id);
  return {
    ...check,
    categories: categoriesFor(
      check.profile.role,
      granted.includes(PERMISSIONS.DOCUMENTS)
    ),
  };
}

export async function listTypes() {
  return must(
    await getSupabaseAdmin()
      .from("document_types")
      .select("code, name, category, financial_year, is_active")
      .order("created_at")
      .order("name")
  );
}

/** Newest first. `q` searches number, name and title. */
export async function listDocuments(
  { type, status, q, offset = 0, limit = PAGE },
  allowedTypes
) {
  const codes = allowedTypes.map((t) => t.code);
  let query = getSupabaseAdmin()
    .from("documents")
    .select(COLUMNS, { count: "exact" })
    .in("type_code", type ? codes.filter((c) => c === type) : codes)
    .order("created_at", { ascending: false })
    .order("id")
    .range(offset, offset + limit - 1);
  if (status) query = query.eq("status", status);
  // Only letters, digits and spaces reach the filter, so it can't be broken out of.
  const words = String(q ?? "")
    .replace(/[^\p{L}\p{M}\p{N} ]/gu, " ")
    .trim()
    .slice(0, 80);
  if (words) {
    const parts = [`holder_name.ilike.%${words}%`, `title.ilike.%${words}%`];
    if (lookupKey(q)) parts.push(`lookup.ilike.%${lookupKey(q)}%`);
    query = query.or(parts.join(","));
  }
  const { data, error, count } = await query;
  if (error) throw new Error(error.message);
  return { rows: data, total: count ?? data.length };
}

export async function getDocument(id) {
  return must(
    await getSupabaseAdmin()
      .from("documents")
      .select(COLUMNS)
      .eq("id", id)
      .maybeSingle()
  );
}

export async function issueDocument(doc, actorId) {
  return must(
    await getSupabaseAdmin().rpc("issue_document", {
      p_type: doc.type,
      p_holder: doc.holder,
      p_title: doc.title,
      p_issued_on: doc.issuedOn,
      p_code: newCode(),
      p_note: doc.note,
      p_actor: actorId,
      p_request_key: doc.requestKey,
    })
  );
}

/** Changes a row only while it still has one of the expected statuses. */
export async function changeDocument(id, from, values) {
  return must(
    await getSupabaseAdmin()
      .from("documents")
      .update(values)
      .eq("id", id)
      .in("status", from)
      .select(COLUMNS)
      .maybeSingle()
  );
}

/** Adds old documents. Numbers already in the register are left alone. */
export async function importDocuments(rows, actorId) {
  const saved = must(
    await getSupabaseAdmin()
      .from("documents")
      .upsert(
        rows.map(({ lookup, ...r }) => ({
          ...r,
          source: "imported",
          created_by: actorId,
        })),
        { onConflict: "lookup", ignoreDuplicates: true }
      )
      .select("number")
  );
  return { added: saved.length, skipped: rows.length - saved.length };
}

export async function addType(type) {
  const { error } = await getSupabaseAdmin()
    .from("document_types")
    .insert(type);
  if (error?.code === "23505")
    return { error: "That short code is already used." };
  if (error) throw new Error(error.message);
  return {};
}

/** For the public verify page: the row with its type's name, or null. */
export async function findByNumber(number) {
  const key = lookupKey(number);
  if (key.length < 5 || key.length > 60) return null;
  const row = must(
    await getSupabaseAdmin()
      .from("documents")
      .select(
        "number, code, holder_name, title, issued_on, status, type:document_types(name)"
      )
      .eq("lookup", key)
      .maybeSingle()
  );
  return row && { ...row, type_name: row.type?.name ?? "Document" };
}
