import { serializeJsonLd, siteGraph } from "@/lib/schema";

/** Renders a JSON-LD script. Defaults to the site-wide Person / Organization / WebSite graph. */
export function JsonLd({ data }: { data?: unknown }) {
  return (
    <script
      type="application/ld+json"
      // serializeJsonLd escapes "<" so the payload cannot close the script tag
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(data ?? siteGraph()) }}
    />
  );
}
