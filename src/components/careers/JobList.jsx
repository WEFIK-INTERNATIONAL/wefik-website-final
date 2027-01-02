import { ArrowRight, Briefcase, MapPin } from "lucide-react";
import TransitionLink from "@/components/ui/TransitionLink";
import { SEO } from "@/lib/seo";
import { format } from "date-fns";
import { getT } from "@/i18n/server";

// Open roles from the CMS, as cards. With none open, an invitation to write.
export default function JobList({ jobs }) {
  const t = getT();
  if (!jobs || jobs.length === 0) {
    return (
      <div className="cr-empty">
        <span className="ct-glow" aria-hidden="true" />
        <h3>{t("careers.jobs.emptyTitle", "No open positions right now.")}</h3>
        <p>
          {t(
            "careers.jobs.emptyText",
            "We are always happy to meet people who love the web. Send us your work and a few lines about you, and we will keep it for the next opening."
          )}
        </p>
        <a className="ct-btn" href={`mailto:${SEO.contact.email}`}>
          {SEO.contact.email}
          <i aria-hidden="true">
            <ArrowRight size={16} />
          </i>
        </a>
      </div>
    );
  }

  return (
    <ul className="cr-jobs">
      {jobs.map((job) => (
        <li key={job.slug.current} className="rv" suppressHydrationWarning>
          <TransitionLink
            href={`/careers/${job.slug.current}`}
            className="cr-job"
          >
            <span className="cr-job-date">
              {t("careers.jobs.posted", "Posted {date}", {
                date: format(new Date(job.postedAt), "MMM dd, yyyy"),
              })}
            </span>
            <span className="cr-job-title">{job.title}</span>
            <span className="cr-job-tags">
              {job.type && (
                <span>
                  <Briefcase size={13} aria-hidden="true" /> {job.type}
                </span>
              )}
              <span>
                <MapPin size={13} aria-hidden="true" /> {job.location}
              </span>
            </span>
            <span className="pc-go" aria-hidden="true">
              <ArrowRight size={18} />
            </span>
          </TransitionLink>
        </li>
      ))}
    </ul>
  );
}
