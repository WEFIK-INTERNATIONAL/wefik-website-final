import "server-only";
import { randomUUID } from "node:crypto";
import { serverClient } from "@/sanity/lib/client";
import { clearCareersCache } from "./applications";

/** Every vacancy, open ones first, for the HR portal. */
export function listJobs() {
  return serverClient.fetch(
    `*[_type == "jobOpening" && !(_id in path("drafts.**"))] | order(isOpen desc, postedAt desc)[0...200]{
      "slug": slug.current, title, type, location, description, responsibilities, requirements, linkedinUrl, applyUrl, postedAt, closesAt, isOpen
    }`
  );
}

const slugify = (t) =>
  t
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80) || "job";

/** Adds a vacancy, or changes the one with this slug. Its address never changes. */
export async function saveJob({ slug, ...job }) {
  const set = Object.fromEntries(
    Object.entries(job).filter(([, v]) => v !== null && v !== undefined)
  );
  const unset = Object.keys(job).filter((k) => job[k] === null);
  if (slug) {
    const id = await serverClient.fetch(
      `*[_type == "jobOpening" && slug.current == $slug && !(_id in path("drafts.**"))][0]._id`,
      { slug }
    );
    if (!id) return null;
    let tx = serverClient.patch(id).set(set);
    if (unset.length) tx = tx.unset(unset);
    await tx.commit();
    await clearCareersCache();
    return { slug };
  }
  const base = slugify(job.title);
  const taken = await serverClient.fetch(
    `count(*[_type == "jobOpening" && slug.current == $base])`,
    { base }
  );
  const fresh = taken ? `${base}-${randomUUID().slice(0, 4)}` : base;
  await serverClient.create({
    _type: "jobOpening",
    ...set,
    slug: { _type: "slug", current: fresh },
    postedAt: new Date().toISOString(),
  });
  await clearCareersCache();
  return { slug: fresh };
}
