"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Check, Copy, Download, Link2, Mail } from "lucide-react";
import LegalBase from "@/components/legal/LegalBase";
import { copyText } from "@/lib/copyText";
import { SEO } from "@/lib/seo";
import {
  BRAND,
  COLOURS,
  LOGO_GROUPS,
  RULES,
  TYPEFACES,
  absoluteAsset,
  imageAddress,
} from "@/lib/brand";

const COPIED_MS = 1800;
const absolute = (href) => absoluteAsset(SEO.domain, href);

// One copy state for the whole page: the last thing copied flashes "Copied"
// and is announced once, instead of every button holding its own timer.
function useCopied() {
  const [copiedId, setCopiedId] = useState(null);
  const [label, setLabel] = useState("");
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async (id, text, said) => {
    const ok = await copyText(text);
    if (!ok) return;
    setCopiedId(id);
    setLabel(said ?? text);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopiedId(null), COPIED_MS);
  };

  return { copiedId, label, copy };
}

function CopyButton({ id, copiedId, onCopy, text, said, children, icon }) {
  const done = copiedId === id;
  const Icon = icon ?? Copy;
  return (
    <button
      type="button"
      className="ba-btn"
      data-copied={done || undefined}
      onClick={() => onCopy(id, text, said)}
    >
      {done ? (
        <Check size={14} aria-hidden="true" />
      ) : (
        <Icon size={14} aria-hidden="true" />
      )}
      {done ? "Copied" : children}
    </button>
  );
}

function AssetCard({ asset, copiedId, onCopy }) {
  const { id, name, use, alt, preview, tone, raster, opaque, files } = asset;

  // The SVG source itself, fetched on demand so a designer can paste the
  // markup straight into Figma or a component.
  const copySvg = async () => {
    const svg = files.find((f) => f.href.endsWith(".svg"));
    if (!svg) return;
    try {
      const res = await fetch(svg.href);
      onCopy(`${id}-svg`, await res.text(), "SVG code");
    } catch {
      onCopy(`${id}-svg`, absolute(svg.href), "file address");
    }
  };

  return (
    <li className="ba-card">
      <div className={`ba-stage is-${opaque ? "plain" : tone}`}>
        {asset.cloud ? (
          // Served by Cloudinary, already resized and in the best format for
          // the browser, so it skips the site's own image optimizer.
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={preview}
            alt={alt}
            width={asset.width}
            height={asset.height}
            loading="lazy"
            decoding="async"
          />
        ) : raster ? (
          <Image
            src={preview}
            alt={alt}
            width={asset.width ?? 640}
            height={asset.height ?? 365}
            sizes="(min-width: 1024px) 400px, 90vw"
          />
        ) : (
          // Plain <img> for the SVGs: the optimizer does not rasterise them,
          // and Google Images indexes the file at the address it is served from.
          /* eslint-disable-next-line @next/next/no-img-element */
          <img src={preview} alt={alt} loading="lazy" decoding="async" />
        )}
      </div>
      <div className="ba-meta">
        <h3>{name}</h3>
        <p>{use}</p>
      </div>
      <div className="ba-actions">
        {files.map((f) => (
          <a
            key={f.href}
            className="ba-btn is-solid"
            href={f.href}
            download
            aria-label={`Download ${name} as ${f.label}`}
          >
            <Download size={14} aria-hidden="true" />
            {f.label}
          </a>
        ))}
        {files.some((f) => f.href.endsWith(".svg")) && (
          <button
            type="button"
            className="ba-btn"
            data-copied={copiedId === `${id}-svg` || undefined}
            onClick={copySvg}
          >
            {copiedId === `${id}-svg` ? (
              <Check size={14} aria-hidden="true" />
            ) : (
              <Copy size={14} aria-hidden="true" />
            )}
            {copiedId === `${id}-svg` ? "Copied" : "SVG code"}
          </button>
        )}
        <CopyButton
          id={`${id}-url`}
          copiedId={copiedId}
          onCopy={onCopy}
          icon={Link2}
          text={absolute(imageAddress(files[0]))}
          said="file address"
        >
          Link
        </CopyButton>
      </div>
    </li>
  );
}

function Swatch({ colour, copiedId, onCopy }) {
  const { id, name, role, hex, rgb, hsl, cmyk, onLight } = colour;
  return (
    <li className="ba-swatch">
      <button
        type="button"
        className="ba-chip"
        style={{ background: hex, color: onLight ? "#ffffff" : "#1c1c1c" }}
        data-copied={copiedId === `${id}-hex` || undefined}
        onClick={() => onCopy(`${id}-hex`, hex, hex)}
        aria-label={`Copy ${name} hex code ${hex}`}
      >
        <span>{copiedId === `${id}-hex` ? "Copied" : hex}</span>
        {copiedId === `${id}-hex` ? <Check size={16} /> : <Copy size={16} />}
      </button>
      <h3>{name}</h3>
      <p>{role}</p>
      <dl className="ba-codes">
        {[
          ["RGB", `rgb(${rgb})`],
          ["HSL", `hsl(${hsl})`],
          ["CMYK", cmyk],
        ].map(([key, value]) => (
          <div key={key}>
            <dt>{key}</dt>
            <dd>
              <button
                type="button"
                data-copied={copiedId === `${id}-${key}` || undefined}
                onClick={() => onCopy(`${id}-${key}`, value, value)}
                aria-label={`Copy ${name} ${key} value ${value}`}
              >
                {copiedId === `${id}-${key}` ? "Copied" : value}
              </button>
            </dd>
          </div>
        ))}
      </dl>
    </li>
  );
}

export default function BrandAssetsPage() {
  const { copiedId, label, copy } = useCopied();

  return (
    <LegalBase
      wide
      eyebrow="Brand"
      title="Asset library"
      intro="Every official WEFIK logo, colour and banner, ready to download or copy in one click. Made for partners, press, clients and anyone writing about us."
      lastUpdated={BRAND.updated}
      actions={
        <div className="ba-hero-actions">
          <a className="ba-kit" href={BRAND.kit} download>
            <Download size={18} aria-hidden="true" />
            Download the full kit
            <span>ZIP · 2.2 MB</span>
          </a>
          <a className="ba-btn" href={`mailto:${SEO.contact.email}`}>
            <Mail size={14} aria-hidden="true" />
            Ask for something else
          </a>
        </div>
      }
    >
      <div className="ba">
        <section className="ba-note" aria-label="How to use these assets">
          <div>
            <h2>Using the WEFIK name</h2>
            <p>
              <strong>WEFIK</strong> in capitals and <strong>Wefik</strong> in
              sentence case are both correct — use whichever suits your copy,
              and the wordmark artwork is lowercase <strong>wefik</strong>.
              Please keep the word whole: no hyphen and no capital letter in the
              middle, so We-Fik and WeFik are the two to avoid. The company is{" "}
              {BRAND.legalName}, so the name never takes Inc. or Corp. after it.
            </p>
          </div>
          <div>
            <h2>Permission</h2>
            <p>
              You may use these files to refer to WEFIK — in articles,
              directories, partner pages, integrations and decks — as long as
              you do not modify them and you follow the rules below. They do not
              imply a partnership or an endorsement.
            </p>
          </div>
        </section>

        {LOGO_GROUPS.map((group) => (
          <section key={group.id} id={group.id} className="ba-sec">
            <div className="ba-head">
              <h2>{group.title}</h2>
              <p>{group.note}</p>
            </div>
            <ul className={group.wide ? "ba-grid is-wide" : "ba-grid"}>
              {group.assets.map((asset) => (
                <AssetCard
                  key={asset.id}
                  asset={asset}
                  copiedId={copiedId}
                  onCopy={copy}
                />
              ))}
            </ul>
          </section>
        ))}

        <section id="colours" className="ba-sec">
          <div className="ba-head">
            <h2>Colours</h2>
            <p>
              The official values. Click any code to copy it — hex, RGB, HSL or
              CMYK for print.
            </p>
          </div>
          <ul className="ba-swatches">
            {COLOURS.map((colour) => (
              <Swatch
                key={colour.id}
                colour={colour}
                copiedId={copiedId}
                onCopy={copy}
              />
            ))}
          </ul>
        </section>

        <section id="type" className="ba-sec">
          <div className="ba-head">
            <h2>Typography</h2>
            <p>
              Both faces are licensed, so they are not in the kit. The wordmark
              files are outlines and need no font to render.
            </p>
          </div>
          <ul className="ba-type">
            {TYPEFACES.map((face) => (
              <li key={face.id}>
                <p
                  className={
                    face.id === "monolith" ? "ba-sample is-mono" : "ba-sample"
                  }
                >
                  {face.sample}
                </p>
                <h3>{face.name}</h3>
                <p className="ba-role">{face.role}</p>
                <p>{face.note}</p>
                <p className="ba-licence">{face.licence}</p>
                <CopyButton
                  id={`${face.id}-css`}
                  copiedId={copiedId}
                  onCopy={copy}
                  text={face.css}
                  said="CSS rule"
                >
                  CSS
                </CopyButton>
              </li>
            ))}
          </ul>
        </section>

        <section id="rules" className="ba-sec">
          <div className="ba-head">
            <h2>Do and don&apos;t</h2>
            <p>What keeps the logo looking like the logo, and what does not.</p>
          </div>
          <div className="ba-rules">
            <div className="ba-rule is-do">
              <h3>Please do</h3>
              <ul>
                {RULES.do.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            </div>
            <div className="ba-rule is-dont">
              <h3>Please don&apos;t</h3>
              <ul>
                {RULES.dont.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="ba-sec ba-contact">
          <h2>Need something that is not here?</h2>
          <p>
            A different format, a vector of the 3D mark, a founder photo or a
            written approval to use the logo — email{" "}
            <a href={`mailto:${SEO.contact.email}`}>{SEO.contact.email}</a> and
            we will send it over.
          </p>
        </section>
      </div>

      <p className="sr-only" aria-live="polite">
        {copiedId ? `${label} copied to clipboard` : ""}
      </p>
    </LegalBase>
  );
}
