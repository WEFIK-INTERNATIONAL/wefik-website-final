"use client";

import Link from "next/link";

// Small, safe Markdown renderer for chat replies. Builds React nodes only
// (never innerHTML) and only links to site paths, https, mailto and tel.

const SITE_HOSTS = new Set(["wefik.in", "www.wefik.in"]);

const LABELS = {
  "/": "Home",
  "/expertise": "Our services",
  "/products": "WEFIK products",
  "/works": "Our work",
  "/agency": "About WEFIK",
  "/blogs": "Blog",
  "/careers": "Careers",
  "/contact": "Contact page",
  "/seo": "SEO services",
  "/free-website-audit": "Free website audit",
  "/socials": "Our socials",
};
const UPPER = new Set(["seo", "crm", "ui", "ux", "ai", "hrms", "saas", "wp"]);

// "/expertise/crm-solutions" -> "CRM Solutions"
export function labelForPath(path) {
  const clean = path.replace(/[?#].*$/, "").replace(/\/$/, "") || "/";
  if (LABELS[clean]) return LABELS[clean];
  const last = clean.split("/").pop() || "";
  return last
    .split("-")
    .map((w) =>
      UPPER.has(w) ? w.toUpperCase() : w[0]?.toUpperCase() + w.slice(1)
    )
    .join(" ");
}

// Returns { href, internal } for allowed targets, or null.
export function safeHref(raw) {
  const href = String(raw || "").trim();
  if (/^\/(?!\/)[\w\-/#?=&.%]*$/.test(href)) return { href, internal: true };
  if (/^mailto:[^\s@]+@[^\s@]+$/i.test(href)) return { href, internal: false };
  if (/^tel:\+?[\d\s-]{6,}$/i.test(href))
    return { href: href.replace(/\s+/g, ""), internal: false };
  try {
    const url = new URL(href);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    if (SITE_HOSTS.has(url.hostname))
      return { href: url.pathname + url.search + url.hash, internal: true };
    return { href: url.href, internal: false };
  } catch {
    return null;
  }
}

// [text](url) | **bold** | https://… | /site/path | email | +91 phone
const INLINE =
  /\[([^\]\n]{1,80})\]\(([^)\s]{1,300})\)|\*\*([^*\n]{1,200})\*\*|(https?:\/\/[^\s)<>"]+[^\s)<>".,!?:;])|((?<![\w/.])\/(?:expertise|products|works|agency|blogs|careers|contact|seo|free-website-audit|socials)(?:\/[a-z0-9-]+)*\/?)|([A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,})|(\+91[\s-]?\d{5}[\s-]?\d{5})/gi;

const LINK_CLASS =
  "font-medium text-[var(--color-accent,#51731a)] underline decoration-[var(--color-accent,#51731a)]/40 underline-offset-2 hover:decoration-current dark:text-[var(--color-accent,#a3e635)]";

function ChatLink({ href, children, onNavigate }) {
  const target = safeHref(href);
  if (!target) return <>{children}</>;
  if (target.internal) {
    return (
      <Link href={target.href} className={LINK_CLASS} onClick={onNavigate}>
        {children}
      </Link>
    );
  }
  const external = target.href.startsWith("http");
  return (
    <a
      href={target.href}
      className={LINK_CLASS}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {children}
    </a>
  );
}

function renderInline(text, keyBase, onNavigate) {
  const out = [];
  let last = 0;
  let m;
  const re = new RegExp(INLINE.source, "gi"); // fresh per call (recursive)
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const k = `${keyBase}-${m.index}`;
    const [, linkText, linkHref, bold, url, path, email, phone] = m;
    if (linkText) {
      out.push(
        <ChatLink key={k} href={linkHref} onNavigate={onNavigate}>
          {linkText}
        </ChatLink>
      );
    } else if (bold) {
      out.push(
        <strong key={k} className="font-semibold">
          {renderInline(bold, k, onNavigate)}
        </strong>
      );
    } else if (url) {
      out.push(
        <ChatLink key={k} href={url} onNavigate={onNavigate}>
          {url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}
        </ChatLink>
      );
    } else if (path) {
      out.push(
        <ChatLink key={k} href={path} onNavigate={onNavigate}>
          {labelForPath(path)}
        </ChatLink>
      );
    } else if (email) {
      out.push(
        <ChatLink key={k} href={`mailto:${email}`}>
          {email}
        </ChatLink>
      );
    } else if (phone) {
      out.push(
        <ChatLink key={k} href={`tel:${phone}`}>
          {phone}
        </ChatLink>
      );
    }
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

// Paths/links in a reply, for the quick-action chips under it.
export function extractLinks(text) {
  const found = new Map();
  const re = new RegExp(INLINE.source, "gi");
  let m;
  while ((m = re.exec(String(text || "")))) {
    const [, linkText, linkHref, , url, path] = m;
    const raw = linkHref || url || path;
    const target = raw && safeHref(raw);
    if (!target || !target.internal) continue;
    const key = target.href.replace(/\/$/, "") || "/";
    if (!found.has(key))
      found.set(key, {
        href: key,
        label: linkText
          ? linkText[0].toUpperCase() + linkText.slice(1)
          : labelForPath(key),
      });
  }
  return [...found.values()];
}

export default function ChatMarkdown({ text, onNavigate }) {
  const lines = String(text || "")
    .replace(/\r/g, "")
    .split("\n");
  const blocks = [];
  let list = null;

  const flushList = () => {
    if (list) blocks.push(list);
    list = null;
  };

  lines.forEach((line, i) => {
    const bullet = line.match(/^\s*(?:[-*•]|(\d+)[.)])\s+(.*)$/);
    const heading = line.match(/^\s*#{1,4}\s+(.*)$/);
    if (bullet) {
      const ordered = Boolean(bullet[1]);
      if (!list || list.ordered !== ordered)
        (flushList(), (list = { type: "list", ordered, items: [] }));
      list.items.push(bullet[2]);
    } else if (!line.trim()) {
      flushList();
    } else {
      flushList();
      blocks.push({
        type: heading ? "heading" : "p",
        text: heading ? heading[1] : line,
        i,
      });
    }
  });
  flushList();

  return (
    <div className="space-y-2">
      {blocks.map((b, bi) => {
        if (b.type === "list") {
          const Tag = b.ordered ? "ol" : "ul";
          return (
            <Tag
              key={bi}
              className={`space-y-1 pl-5 ${b.ordered ? "list-decimal" : "list-disc"} marker:text-[var(--color-accent,#51731a)] dark:marker:text-[var(--color-accent,#a3e635)]`}
            >
              {b.items.map((item, ii) => (
                <li key={ii} className="pl-0.5">
                  {renderInline(item, `${bi}-${ii}`, onNavigate)}
                </li>
              ))}
            </Tag>
          );
        }
        return (
          <div
            key={bi}
            className={b.type === "heading" ? "font-semibold" : undefined}
          >
            {renderInline(b.text, `${bi}`, onNavigate)}
          </div>
        );
      })}
    </div>
  );
}
