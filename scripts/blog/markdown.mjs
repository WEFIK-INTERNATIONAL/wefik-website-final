// Article markdown (front matter + a small subset of markdown) to Sanity
// Portable Text. Supports: ## and ### headings, paragraphs, "- " bullets,
// "> " quotes,
// **bold**, *italic* and [text](url) links: what the blog page renders.

let n = 0;
const key = () =>
  `k${(n++).toString(36)}${Math.random().toString(36).slice(2, 8)}`;

export function parseArticle(src) {
  const m = src.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) return { meta: {}, body: src };
  const meta = {};
  for (const line of m[1].split("\n")) {
    const i = line.indexOf(":");
    if (i < 1) continue;
    let v = line.slice(i + 1).trim();
    if (/^".*"$/.test(v)) v = v.slice(1, -1);
    meta[line.slice(0, i).trim()] = v;
  }
  return { meta, body: m[2] };
}

// One line of inline markdown to spans plus link definitions.
function inline(text) {
  const children = [];
  const markDefs = [];
  const re = /\*\*(.+?)\*\*|\*(.+?)\*|\[([^\]]+)\]\(([^)]+)\)/g;
  let last = 0;
  const push = (t, marks = []) =>
    t && children.push({ _type: "span", _key: key(), text: t, marks });
  for (let m; (m = re.exec(text));) {
    push(text.slice(last, m.index));
    if (m[1] !== undefined) push(m[1], ["strong"]);
    else if (m[2] !== undefined) push(m[2], ["em"]);
    else {
      const k = key();
      markDefs.push({ _type: "link", _key: k, href: m[4] });
      push(m[3], [k]);
    }
    last = re.lastIndex;
  }
  push(text.slice(last));
  if (!children.length) push(" ");
  return { children, markDefs };
}

const block = (text, style = "normal", list) => ({
  _type: "block",
  _key: key(),
  style,
  ...(list && { listItem: list, level: 1 }),
  ...inline(text),
});

export function toPortableText(md) {
  const out = [];
  let para = [];
  const flush = () => {
    if (para.length) out.push(block(para.join(" ")));
    para = [];
  };
  for (const raw of md.split("\n")) {
    const line = raw.trim();
    if (!line) flush();
    else if (line.startsWith("### "))
      (flush(), out.push(block(line.slice(4), "h3")));
    else if (line.startsWith("## "))
      (flush(), out.push(block(line.slice(3), "h2")));
    else if (line.startsWith("> "))
      (flush(), out.push(block(line.slice(2), "blockquote")));
    else if (/^\d+\. /.test(line))
      (flush(),
        out.push(block(line.replace(/^\d+\. /, ""), "normal", "number")));
    else if (line.startsWith("- "))
      (flush(), out.push(block(line.slice(2), "normal", "bullet")));
    else para.push(line);
  }
  flush();
  return out;
}
