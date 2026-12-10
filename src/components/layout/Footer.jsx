"use client";
import React, { useState, useRef, useEffect } from "react";
import CallToActionCom from "@/components/ui/CallToActionCom";
import { gsap } from "@/lib/gsap";
import TransitionLink from "@/components/ui/TransitionLink";
import SocialIcon from "@/components/ui/SocialIcon";
import { SOCIALS } from "@/lib/socials";
import { SEO, officeMapUrl } from "@/lib/seo";

// Footer labels are short enough to sit on one line, so every link in every
// column has the same height and rhythm. Page titles stay full-length.
// The footer lists a curated set of services on one line each; the full list
// lives on /expertise. Labels are shortened to fit the column.
const FOOTER_SERVICES = [
  ["web-design", "Web Design"],
  ["web-development", "Web Development"],
  ["website-maintenance", "Site Maintenance"],
  ["cloud-server-solutions", "Cloud & Servers"],
  ["crm-solutions", "CRM Solutions"],
  ["custom-software", "Custom Software"],
  ["digital-marketing", "Digital Marketing"],
];

const linkColumns = [
  {
    title: "Pages",
    links: [
      { name: "Home", url: "/" },
      { name: "Agency", url: "/agency" },
      { name: "Expertise", url: "/expertise" },
      { name: "Products", url: "/products" },
      { name: "Works", url: "/works" },
      { name: "Blogs", url: "/blogs" },
      { name: "Careers", url: "/careers" },
      { name: "Socials", url: "/socials" },
      { name: "Contact", url: "/contact" },
    ],
  },
  {
    title: "Services",
    links: [
      ...FOOTER_SERVICES.map(([slug, name]) => ({
        name,
        url: `/expertise/${slug}`,
      })),
      { name: "SEO Services", url: "/seo" },
      { name: "All Services", url: "/expertise" },
      { name: "Free Website Audit", url: "/free-website-audit" },
    ],
  },
  {
    title: "Legal",
    links: [
      { name: "Privacy Policy", url: "/legal/privacy-policy" },
      { name: "Terms of Service", url: "/legal/terms" },
      { name: "Refund Policy", url: "/legal/refund-cancellation-policy" },
      { name: "Cookie Policy", url: "/legal/cookiepolicy" },
      { name: "Data Protection", url: "/legal/data-protection" },
      { name: "Imprint", url: "/legal/imprint" },
    ],
  },
  {
    title: "Socials",
    links: SOCIALS.map(({ name, url, iconPath }) => ({ name, url, iconPath })),
  },
];

const LINK =
  "text-text-muted hover:text-accent inline-flex items-center gap-2.5 whitespace-nowrap text-[15px] leading-6 transition-colors";
const HEADING =
  "text-accent font-big text-2xl leading-none font-black tracking-tight uppercase";

const FooterLink = ({ link }) => {
  const content = (
    <>
      {link.iconPath && (
        <span className="border-border/60 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border">
          <SocialIcon path={link.iconPath} size={12} />
        </span>
      )}
      {link.name}
    </>
  );
  return link.url.startsWith("/") ? (
    <TransitionLink href={link.url} className={LINK}>
      {content}
    </TransitionLink>
  ) : (
    <a
      href={link.url}
      className={LINK}
      target="_blank"
      rel="noopener noreferrer"
    >
      {content}
    </a>
  );
};

const LinkList = ({ links }) => (
  <ul className="flex flex-col gap-3">
    {links.map((link) => (
      <li key={link.url} className="flex h-6 items-center">
        <FooterLink link={link} />
      </li>
    ))}
  </ul>
);

const AccordionItem = ({ column, isLast, isOpen, onToggle }) => {
  const contentRef = useRef(null);

  useEffect(() => {
    const el = contentRef.current;
    if (!el) return;
    if (isOpen) {
      gsap.fromTo(
        el,
        { height: 0, marginTop: 0 },
        { height: "auto", marginTop: 16, duration: 0.35, ease: "power2.out" }
      );
    } else {
      gsap.to(el, {
        height: 0,
        marginTop: 0,
        duration: 0.3,
        ease: "power2.in",
      });
    }
  }, [isOpen]);

  return (
    <div>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        className="flex w-full cursor-pointer items-center justify-between"
      >
        <h3 className={HEADING}>{column.title}</h3>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          style={{
            transition: "transform 0.3s ease",
            transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
          }}
          className="text-text-muted"
        >
          <polyline points="6 9 12 15 18 9"></polyline>
        </svg>
      </button>
      <div ref={contentRef} className="h-0 overflow-hidden">
        <LinkList links={column.links} />
      </div>
      {!isLast && <hr className="border-border/10 mt-5 border-t" />}
    </div>
  );
};

const MobileColumns = () => {
  const [openIndex, setOpenIndex] = useState(null);
  return (
    <div className="flex flex-col gap-5 md:hidden">
      {linkColumns.map((column, index) => (
        <AccordionItem
          key={column.title}
          column={column}
          isLast={index === linkColumns.length - 1}
          isOpen={openIndex === index}
          onToggle={() => setOpenIndex((p) => (p === index ? null : index))}
        />
      ))}
    </div>
  );
};

function Footer() {
  return (
    <section className="to-bg-footer font-neue relative overflow-x-clip bg-linear-to-b from-transparent pt-24">
      <div className="mx-auto max-w-7xl px-6">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Brand + contact: one block, so the left side is part of the grid */}
          <div className="flex flex-col gap-8 lg:col-span-4">
            <div className="flex flex-col gap-3">
              <TransitionLink href="/" className="w-fit">
                <p className="text-text-primary text-2xl font-medium md:text-4xl">
                  WEFIK
                </p>
              </TransitionLink>
              <p className="text-text-muted max-w-sm leading-relaxed">
                From websites and apps to design, branding, and digital
                campaigns, we turn your ideas into reality.
              </p>
            </div>
            <address className="text-text-muted flex flex-col gap-3 text-[15px] leading-6 not-italic">
              <a
                href={officeMapUrl(SEO.offices[0])}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-accent w-fit transition-colors"
              >
                {SEO.offices[0].street},
                <br />
                {SEO.offices[0].city} {SEO.offices[0].postalCode}
              </a>
              <a
                href="mailto:info@wefik.in"
                className="hover:text-accent w-fit transition-colors"
              >
                info@wefik.in
              </a>
              <a
                href="tel:+919609653522"
                className="hover:text-accent w-fit whitespace-nowrap transition-colors"
              >
                +91 96096 53522
              </a>
            </address>
          </div>

          <div className="lg:col-span-8">
            <MobileColumns />
            <div className="hidden gap-8 md:grid md:grid-cols-4 lg:gap-10">
              {linkColumns.map((column) => (
                <div key={column.title} className="flex flex-col gap-5">
                  <h3 className={HEADING}>{column.title}</h3>
                  <LinkList links={column.links} />
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="border-border/10 mt-16 mb-5 flex flex-col items-center gap-4 border-t pt-6 md:flex-row md:justify-between">
          <p className="text-text-subtle text-sm">
            © {new Date().getFullYear()}{" "}
            <span className="text-accent">WEFIK</span>. All rights reserved.
          </p>
          {process.env.NEXT_PUBLIC_PORTAL_ENABLED === "true" && (
            <TransitionLink
              href="/login"
              className="text-text-muted hover:text-text-primary text-sm transition"
            >
              Staff Portal
            </TransitionLink>
          )}
        </div>
      </div>
      <div className="border-border/10 border-t pt-5">
        <CallToActionCom />
      </div>
    </section>
  );
}

export default Footer;
