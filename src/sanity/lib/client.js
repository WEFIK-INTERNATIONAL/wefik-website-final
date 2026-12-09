import { createClient } from "next-sanity";

const config = {
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET,
  apiVersion: "2024-01-01",
};

// without a project id the clients cannot be created; callers fall back to
// empty content so builds and previews still work without cms credentials
export const isSanityConfigured = Boolean(config.projectId && config.dataset);

export const client = isSanityConfigured
  ? createClient({
      ...config,
      useCdn: true,
    })
  : null;

// the token can read drafts, so public reads are pinned to published content
export const serverClient = isSanityConfigured
  ? createClient({
      ...config,
      useCdn: false,
      token: process.env.SANITY_API_TOKEN,
      perspective: "published",
    })
  : null;

export const previewClient = isSanityConfigured
  ? createClient({
      ...config,
      useCdn: false,
      token: process.env.SANITY_API_TOKEN,
      perspective: "previewDrafts",
    })
  : null;
