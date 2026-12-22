import { PortableText } from "@portabletext/react";
import Image from "next/image";
import { urlFor } from "@/sanity/lib/image";

// Plain elements: the article typography lives in studio.css (.bp-body).
const components = {
  types: {
    image: ({ value }) => (
      <figure>
        <div className="bp-fig">
          <Image
            src={urlFor(value).url()}
            alt={value.alt || value.caption || "Blog article image"}
            fill
            sizes="(max-width: 768px) 100vw, 768px"
          />
        </div>
        {value.caption && <figcaption>{value.caption}</figcaption>}
      </figure>
    ),
  },
  block: {
    // the article title is the page's only h1
    h1: ({ children }) => <h2>{children}</h2>,
    h2: ({ children }) => <h2>{children}</h2>,
    h3: ({ children }) => <h3>{children}</h3>,
    h4: ({ children }) => <h4>{children}</h4>,
    normal: ({ children }) => <p>{children}</p>,
    blockquote: ({ children }) => <blockquote>{children}</blockquote>,
  },
  list: {
    bullet: ({ children }) => <ul>{children}</ul>,
    number: ({ children }) => <ol>{children}</ol>,
  },
  marks: {
    link: ({ children, value }) => {
      const isExternal = value.href && !value.href.startsWith("/");
      return (
        <a
          href={value.href}
          rel={isExternal ? "noopener noreferrer" : undefined}
          target={isExternal ? "_blank" : undefined}
        >
          {children}
        </a>
      );
    },
  },
};

export default function PortableTextContent({ value }) {
  if (!value) return null;
  return (
    <div className="bp-prose">
      <PortableText value={value} components={components} />
    </div>
  );
}
