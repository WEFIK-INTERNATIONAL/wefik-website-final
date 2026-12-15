"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";

// A dropdown that looks like the rest of the site. The browser's own list
// cannot be styled, so this is a listbox: arrow keys, Home/End, type-ahead,
// Enter or Space to choose, Escape to close. The chosen value is kept in a
// hidden input, so a surrounding <form> reads it like a normal <select>.
export default function SelectField({
  id,
  name,
  options,
  defaultValue = "",
  className = "",
}) {
  const list = useId();
  const root = useRef(null);
  const panel = useRef(null);
  const typed = useRef({ text: "", timer: 0 });
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState(defaultValue);
  const [active, setActive] = useState(0);
  const [up, setUp] = useState(false);

  const selected = Math.max(
    0,
    options.findIndex((o) => o.value === value)
  );
  const optionId = (i) => `${list}-${i}`;

  const show = () => {
    // open upwards when there is no room below the field
    const r = root.current.getBoundingClientRect();
    setUp(window.innerHeight - r.bottom < 340 && r.top > 340);
    setActive(selected);
    setOpen(true);
  };
  const choose = (i) => {
    setValue(options[i].value);
    setOpen(false);
  };

  // close on an outside press
  useEffect(() => {
    if (!open) return;
    const away = (e) => {
      if (!root.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);

  // keep the highlighted row in view
  useEffect(() => {
    if (open)
      panel.current
        ?.querySelector(`[data-i="${active}"]`)
        ?.scrollIntoView({ block: "nearest" });
  }, [open, active]);

  const onKeyDown = (e) => {
    const last = options.length - 1;
    const move = (i) => {
      e.preventDefault();
      if (!open) show();
      setActive(Math.min(last, Math.max(0, i)));
    };
    if (e.key === "ArrowDown") move(open ? active + 1 : selected);
    else if (e.key === "ArrowUp") move(open ? active - 1 : selected);
    else if (e.key === "Home" && open) move(0);
    else if (e.key === "End" && open) move(last);
    else if (e.key === "Escape" && open) {
      e.preventDefault();
      setOpen(false);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (open) choose(active);
      else show();
    } else if (e.key === "Tab") setOpen(false);
    else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey) {
      // type-ahead: "sh" jumps to "Shopify Development"
      const t = typed.current;
      clearTimeout(t.timer);
      t.text += e.key.toLowerCase();
      t.timer = setTimeout(() => (t.text = ""), 600);
      const hit = options.findIndex((o) =>
        o.label.toLowerCase().startsWith(t.text)
      );
      if (hit >= 0) move(hit);
    }
  };

  return (
    <div className={`sf ${open ? "is-open" : ""} ${className}`} ref={root}>
      <input type="hidden" name={name} value={value} />
      <button
        type="button"
        id={id}
        className="sf-btn"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={list}
        aria-activedescendant={open ? optionId(active) : undefined}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={onKeyDown}
      >
        <span>{options[selected].label}</span>
        <ChevronDown size={18} aria-hidden="true" />
      </button>
      <ul
        id={list}
        ref={panel}
        role="listbox"
        className={up ? "sf-list is-up" : "sf-list"}
        hidden={!open}
        data-lenis-prevent
      >
        {options.map((o, i) => (
          <li
            key={o.value || "none"}
            id={optionId(i)}
            data-i={i}
            role="option"
            aria-selected={i === selected}
            className={i === active ? "is-active" : undefined}
            onPointerEnter={() => setActive(i)}
            onPointerDown={(e) => e.preventDefault()}
            onClick={() => choose(i)}
          >
            <span>{o.label}</span>
            {i === selected && <Check size={16} aria-hidden="true" />}
          </li>
        ))}
      </ul>
    </div>
  );
}
