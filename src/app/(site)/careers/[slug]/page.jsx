import React from "react";
import { notFound } from "next/navigation";
import { getJobBySlug, getOpenJobs } from "@/sanity/lib/queries";
import { format } from "date-fns";
import {
  ArrowLeft,
  MapPin,
  Briefcase,
  Clock,
  CheckCircle2,
} from "lucide-react";
import TransitionLink from "@/components/ui/TransitionLink";
import ApplySection from "@/components/careers/ApplySection";
import { SEO, canonical } from "@/lib/seo";
import { EMPLOYMENT_TYPES, jobDescriptionHtml } from "@/lib/jobs";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const job = await getJobBySlug(slug);
  if (!job) return {};

  const url = canonical(`/careers/${slug}`);
  return {
    title: `${job.title} — We're Hiring`,
    description: job.description
      ? `${job.description.slice(0, 155)}…`
      : `Wefik is hiring a ${job.title} in ${job.location}. Join our Kolkata-based digital agency.`,
    keywords: [
      `${job.title} job India`,
      `${job.title} remote job`,
      "digital agency jobs India",
      "wefik careers",
      "web design jobs Kolkata",
    ],
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      url,
      title: `${job.title} | Careers at ${SEO.siteName}`,
      description: job.description ?? `Join Wefik as a ${job.title}.`,
      images: [
        {
          url: "/opengraph-image.jpg",
          width: 1200,
          height: 630,
          alt: `${job.title} at WEFIK`,
        },
      ],
    },
  };
}

export async function generateStaticParams() {
  const jobs = await getOpenJobs();
  return jobs.map((job) => ({ slug: job.slug.current }));
}

export default async function JobDetailPage({ params }) {
  const { slug } = await params;
  const job = await getJobBySlug(slug);

  // Closed roles and roles past their closing date are gone from the site.
  const today = new Date().toISOString().slice(0, 10);
  if (!job || job.isOpen === false || (job.closesAt && job.closesAt < today))
    notFound();

  const url = canonical(`/careers/${slug}`);

  const remote = job.location === "Remote";
  const jobPostingSchema = {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    "@id": `${url}/#jobposting`,
    url,
    title: job.title,
    description: jobDescriptionHtml(job),
    datePosted: job.postedAt,
    // Only when the role states it; no guessed default.
    ...(EMPLOYMENT_TYPES[job.type]
      ? { employmentType: EMPLOYMENT_TYPES[job.type] }
      : {}),
    hiringOrganization: {
      "@type": "Organization",
      "@id": `${SEO.domain}/#organization`,
      name: SEO.siteName,
      sameAs: SEO.domain,
      logo: `${SEO.domain}/icon-512.png`,
    },
    // "location" in the CMS is the work arrangement (Remote / On-site /
    // Hybrid), not a city: on-site and hybrid roles are at the main office.
    ...(remote
      ? {
          jobLocationType: "TELECOMMUTE",
          applicantLocationRequirements: { "@type": "Country", name: "India" },
        }
      : {
          jobLocation: {
            "@type": "Place",
            address: {
              "@type": "PostalAddress",
              streetAddress: SEO.address.street,
              addressLocality: SEO.address.city,
              addressRegion: SEO.address.state,
              postalCode: SEO.address.postalCode,
              addressCountry: SEO.address.countryCode,
            },
          },
        }),
    // Applications are taken on this page (form with resume upload).
    directApply: true,
    ...(job.closesAt ? { validThrough: `${job.closesAt}T23:59:59+05:30` } : {}),
    breadcrumb: {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SEO.domain },
        {
          "@type": "ListItem",
          position: 2,
          name: "Careers",
          item: canonical("/careers"),
        },
        { "@type": "ListItem", position: 3, name: job.title, item: url },
      ],
    },
  };

  const lists = [
    ["What you'll do", job.responsibilities],
    ["What you'll need", job.requirements],
  ].filter(([, items]) => items?.length > 0);

  return (
    <main id="main">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jobPostingSchema) }}
      />
      <article>
        <header className="wrap bp-head jb-head">
          <TransitionLink href="/careers" className="more">
            <ArrowLeft size={16} aria-hidden="true" /> Back to Careers
          </TransitionLink>
          <h1>{job.title}</h1>
          <ul className="cr-facts">
            {job.type && (
              <li>
                <Briefcase size={15} aria-hidden="true" /> {job.type}
              </li>
            )}
            <li>
              <MapPin size={15} aria-hidden="true" /> {job.location}
            </li>
            <li>
              <Clock size={15} aria-hidden="true" />
              Posted {format(new Date(job.postedAt), "MMMM dd, yyyy")}
            </li>
          </ul>
        </header>

        <div className="wrap jb-body">
          <section>
            <h2>About the role</h2>
            <p>{job.description}</p>
          </section>

          {lists.map(([title, items]) => (
            <section key={title}>
              <h2>{title}</h2>
              <ul className="jb-list">
                {items.map((item, idx) => (
                  <li key={idx}>
                    <CheckCircle2 size={20} aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </section>
          ))}

          <ApplySection
            jobTitle={job.title}
            jobSlug={job.slug.current}
            applyUrl={job.applyUrl}
            linkedinUrl={job.linkedinUrl}
          />
        </div>
      </article>
    </main>
  );
}
