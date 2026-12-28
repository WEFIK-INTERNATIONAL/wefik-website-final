#!/usr/bin/env node
// Publish the articles in content/blog/*.md to Sanity as "blog" documents,
// the same shape as the posts made in Studio: WEFIK author, an existing
// category, a 1440x810 cover with alt text, excerpt and Portable Text body.
//
//   node scripts/blog/publish.mjs --dry-run        # show what would be sent
//   SANITY_WRITE_TOKEN=... node scripts/blog/publish.mjs [slug ...]
//
// Re-running updates the same post (fixed _id), never duplicates it, and
// keeps the first publish date.
import fs from "node:fs";
import path from "node:path";
import { parseArticle, toPortableText } from "./markdown.mjs";

const PROJECT = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "31yqrqxn";
const DATASET = process.env.NEXT_PUBLIC_SANITY_DATASET || "wefik-db";
const API = `https://${PROJECT}.api.sanity.io/v2024-01-01`;
const DIR = "content/blog";
const AUTHOR_NAME = "WEFIK";

const args = process.argv.slice(2);
const dry = args.includes("--dry-run");
const only = args.filter((a) => !a.startsWith("--"));
// Without a token in the environment the request still goes out; a proxy
// that holds the key adds it.
const auth = {
  Authorization: `Bearer ${process.env.SANITY_WRITE_TOKEN || "set-by-proxy"}`,
};

async function api(pathname, init = {}) {
  const res = await fetch(`${API}${pathname}`, {
    ...init,
    headers: { ...auth, ...init.headers },
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok)
    throw new Error(
      `${res.status} ${pathname.split("?")[0]}: ${JSON.stringify(body).slice(0, 300)}`
    );
  return body;
}
const query = (q, params = {}) => {
  const qs = new URLSearchParams({ query: q, perspective: "published" });
  for (const [k, v] of Object.entries(params))
    qs.set(`$${k}`, JSON.stringify(v));
  return api(`/data/query/${DATASET}?${qs}`).then((r) => r.result);
};

const articles = fs
  .readdirSync(DIR)
  .filter((f) => f.endsWith(".md"))
  .map((f) => {
    const { meta, body } = parseArticle(
      fs.readFileSync(path.join(DIR, f), "utf8")
    );
    return {
      ...meta,
      blocks: toPortableText(body),
      image: path.join(DIR, `${meta.slug}.jpg`),
    };
  })
  .filter((a) => !only.length || only.includes(a.slug));

if (!articles.length) throw new Error("No articles to publish.");

const docFor = (a, { id, authorId, categoryId, assetId, publishedAt }) => ({
  _id: id,
  _type: "blog",
  title: a.title,
  slug: { _type: "slug", current: a.slug },
  author: { _type: "reference", _ref: authorId },
  coverImage: {
    _type: "image",
    asset: { _type: "reference", _ref: assetId },
    alt: a.coverAlt,
  },
  publishedAt,
  categories: [{ _type: "reference", _ref: categoryId, _key: "c0" }],
  excerpt: a.excerpt,
  body: a.blocks,
});

if (dry) {
  for (const a of articles) {
    const doc = docFor(a, {
      id: `blog-${a.slug}`,
      authorId: "<WEFIK author>",
      categoryId: `<category ${a.category}>`,
      assetId: "<uploaded cover>",
      publishedAt: "<now>",
    });
    console.log(
      `\n== ${a.slug}: ${a.blocks.length} blocks, cover ${fs.statSync(a.image).size} bytes`
    );
    console.log(
      JSON.stringify({ ...doc, body: `[${doc.body.length} blocks]` }, null, 2)
    );
  }
  process.exit(0);
}

const author = await query(`*[_type == "author" && name == $n][0]{_id}`, {
  n: AUTHOR_NAME,
});
if (!author) throw new Error(`No author named ${AUTHOR_NAME} in Sanity.`);

for (const a of articles) {
  const category = await query(
    `*[_type == "category" && slug.current == $s][0]{_id}`,
    { s: a.category }
  );
  if (!category)
    throw new Error(`No category with slug "${a.category}" in Sanity.`);
  const existing = await query(
    `*[_type == "blog" && slug.current == $s][0]{_id, publishedAt}`,
    { s: a.slug }
  );

  const upload = await api(`/assets/images/${DATASET}?filename=${a.slug}.jpg`, {
    method: "POST",
    headers: { "Content-Type": "image/jpeg" },
    body: fs.readFileSync(a.image),
  });

  const doc = docFor(a, {
    id: existing?._id ?? `blog-${a.slug}`,
    authorId: author._id,
    categoryId: category._id,
    assetId: upload.document._id,
    publishedAt: existing?.publishedAt ?? new Date().toISOString(),
  });
  await api(`/data/mutate/${DATASET}?returnIds=true`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ mutations: [{ createOrReplace: doc }] }),
  });
  console.log(
    `${existing ? "updated" : "published"}: https://www.wefik.in/blogs/${a.slug}`
  );
}
