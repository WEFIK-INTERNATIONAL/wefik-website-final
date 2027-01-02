"use client";

import { useId, useState } from "react";
import { Plus } from "lucide-react";
import Mark from "@/components/studio/Mark";
import { useT } from "@/i18n/client";

// Accordion styled as a stack of folders. items: [question, answer][]
export default function Faq({ items, title }) {
  const { t } = useT();
  const [open, setOpen] = useState(0);
  const id = useId();
  return (
    <section className="wrap sec faq">
      <div className="faq-head rv">
        <p className="eyebrow">{t("client.common.faq.eyebrow", "FAQ")}</p>
        <h2>
          {title ?? t("client.common.faq.title", "Questions founders ask.")}
        </h2>
        <p className="lead">
          {t(
            "client.common.faq.lead",
            "Still have a question? Ask our assistant or message us."
          )}
        </p>
      </div>
      <ul className="rv">
        {items.map(([q, a], i) => (
          <li key={q} className={open === i ? "is-open" : undefined}>
            <div className="faq-in">
              <div className="faq-answer" id={`${id}-${i}`}>
                <div>
                  <div className="faq-sheet">
                    <span className="faq-from">
                      <span aria-hidden="true">
                        <Mark size={15} />
                      </span>
                      WEFIK
                    </span>
                    <p>{a}</p>
                  </div>
                </div>
              </div>
              <div className="faq-front">
                <button
                  type="button"
                  aria-expanded={open === i}
                  aria-controls={`${id}-${i}`}
                  onClick={() => setOpen(open === i ? -1 : i)}
                >
                  <b aria-hidden="true">{String(i + 1).padStart(2, "0")}</b>
                  <span>{q}</span>
                  <i aria-hidden="true">
                    <Plus size={18} />
                  </i>
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
