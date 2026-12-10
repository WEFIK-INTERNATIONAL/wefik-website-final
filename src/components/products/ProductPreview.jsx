import ProductLogo from "./ProductLogo";
import { productHost } from "@/lib/products";

// A drawn interface preview in a browser frame, built from the product's
// own feature list. Used until real screenshots are added to the product
// (`screenshots`), which are shown instead.
export default function ProductPreview({ product }) {
  const [from, to] = product.color;

  if (product.screenshots?.length) {
    return (
      <div className="grid gap-4">
        {product.screenshots.map((src, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={src}
            src={src}
            alt={`${product.name} screenshot ${i + 1}`}
            className="border-border w-full rounded-2xl border"
            loading="lazy"
          />
        ))}
      </div>
    );
  }

  const nav = product.features.slice(0, 5).map(([t]) => t);
  return (
    <figure className="m-0 min-w-0">
      <div className="border-border bg-bg-card overflow-hidden rounded-3xl border shadow-2xl shadow-black/10">
        {/* Browser bar */}
        <div className="border-border flex items-center gap-3 border-b px-4 py-3">
          <span className="flex gap-1.5" aria-hidden>
            <span className="h-2.5 w-2.5 rounded-full bg-red-400/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-green-500/80" />
          </span>
          <span className="bg-bg-primary text-text-subtle mx-auto max-w-xs flex-1 truncate rounded-full px-4 py-1 text-center text-xs">
            {productHost(product)}
          </span>
        </div>
        {/* App */}
        <div className="grid min-h-[300px] grid-cols-[112px_minmax(0,1fr)] sm:grid-cols-[150px_minmax(0,1fr)] md:min-h-[360px] md:grid-cols-[190px_minmax(0,1fr)]">
          <aside className="border-border bg-bg-primary/60 flex flex-col gap-1 border-r p-3 md:p-4">
            <div className="mb-3 flex items-center gap-2">
              <ProductLogo product={product} size={26} />
              <span className="text-text-primary truncate text-sm font-bold">
                {product.name}
              </span>
            </div>
            {nav.map((item, i) => (
              <span
                key={item}
                className="truncate rounded-lg px-2.5 py-2 text-[11px] font-medium md:text-xs"
                style={
                  i === 0
                    ? { background: `${from}1f`, color: from }
                    : { color: "var(--color-text-muted)" }
                }
              >
                {item}
              </span>
            ))}
          </aside>
          <div className="flex flex-col gap-4 p-4 md:p-6">
            <div className="flex items-center justify-between gap-3">
              <span className="text-text-primary truncate text-sm font-bold md:text-base">
                {nav[0]}
              </span>
              <span
                className="shrink-0 rounded-full px-3 py-1 text-[10px] font-bold text-white"
                style={{ background: from }}
              >
                Live
              </span>
            </div>
            <div className="grid grid-cols-3 gap-3" aria-hidden>
              {[0.9, 0.6, 0.75].map((w, i) => (
                <div key={i} className="border-border rounded-xl border p-3">
                  <div className="bg-text-subtle/20 mb-2 h-1.5 w-1/2 rounded-full" />
                  <div
                    className="h-3 rounded-full"
                    style={{
                      width: `${w * 100}%`,
                      background: `linear-gradient(90deg, ${from}, ${to})`,
                    }}
                  />
                </div>
              ))}
            </div>
            <div
              aria-hidden
              className="border-border flex flex-1 items-end gap-2 rounded-xl border p-4"
            >
              {[40, 65, 50, 80, 60, 95, 70, 85].map((h, i) => (
                <span
                  key={i}
                  className="flex-1 rounded-t-md"
                  style={{
                    height: `${h}%`,
                    minHeight: 12,
                    background: `linear-gradient(180deg, ${to}, ${from})`,
                    opacity: 0.35 + (i % 4) * 0.18,
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
      <figcaption className="text-text-subtle mt-3 text-center text-xs">
        Illustrative preview of {product.name}
      </figcaption>
    </figure>
  );
}
