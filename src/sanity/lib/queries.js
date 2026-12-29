import { readClient as client } from "./client";
import { mergeWorks, getClientWork } from "@/lib/client-works";

function fetchOr(fallback, query, params = {}) {
  if (!client) return Promise.resolve(fallback);
  return client.fetch(query, params, { next: { revalidate: 60 } });
}

// Single-document lookups: a CMS error is logged and treated as "not found",
// so a bad request shows the 404 page instead of a server error.
function fetchOneOr(fallback, query, params) {
  return fetchOr(fallback, query, params).catch((err) => {
    console.error(
      "[sanity] lookup failed:",
      params,
      err?.statusCode ?? "",
      err?.message
    );
    return fallback;
  });
}

// Posts are written ahead and go live at their publish time: until then they
// are left out of the blog list, their own page and the sitemap.
export const PUBLISHED = "defined(publishedAt) && publishedAt <= now()";

export async function getAllBlogs() {
  return fetchOr(
    [],
    `*[_type == "blog" && ${PUBLISHED}] | order(publishedAt desc){
      title, slug, excerpt, publishedAt, _updatedAt,
      coverImage{
        asset->{
          _id,
          metadata{ lqip }
        },
        alt
      },
      "author": author->{ name, image },
      "categories": categories[]->{ title, slug }
    }`,
    {}
  );
}

export async function getBlogBySlug(slug) {
  return fetchOneOr(
    null,
    `*[_type == "blog" && slug.current == $slug && ${PUBLISHED}][0]{
      title, slug, excerpt, publishedAt, _updatedAt, body,
      coverImage{
        asset->{
          _id,
          metadata{ lqip }
        },
        alt
      },
      "author": author->{ name, image },
      "categories": categories[]->{ title, slug }
    }`,
    { slug }
  );
}

// CMS case studies plus the client works kept in code (src/lib/client-works.js).
export async function getAllWorks() {
  const cms = await fetchOr(
    [],
    `*[_type == "work"] | order(completedAt desc){
      _type, _updatedAt,
      title, slug, description, tags, featured, completedAt,
      "category": category->{ title, slug },
      coverImage{
        asset->{
          _id,
          metadata{ lqip }
        },
        alt
      }
    }`,
    {}
  );
  return mergeWorks(cms);
}

export async function getWorkBySlug(slug) {
  const cms = await fetchOneOr(
    null,
    `*[_type == "work" && slug.current == $slug][0]{
      title, slug, coverImage, images, description, tags, projectUrl, completedAt
    }`,
    { slug }
  );
  return cms ?? getClientWork(slug);
}

export async function getHomeFeaturedWorks() {
  return fetchOr(
    [],
    `*[_type == "homeFeaturedWork"] | order(order asc){
      title, slug, category, coverImage{
        asset->{
          _id,
          metadata{ lqip }
        },
        alt
      }, tags, order
    }`,
    {}
  );
}

export async function getOpenJobs() {
  return fetchOr(
    [],
    `*[_type == "jobOpening" && isOpen == true
       && (!defined(closesAt) || closesAt >= $today)] | order(postedAt desc){
      title, slug, type, location, description, responsibilities, requirements, applyUrl, linkedinUrl, closesAt, postedAt
    }`,
    { today: new Date().toISOString().slice(0, 10) }
  );
}

export async function getJobBySlug(slug) {
  return fetchOneOr(
    null,
    `*[_type == "jobOpening" && slug.current == $slug][0]`,
    {
      slug,
    }
  );
}
