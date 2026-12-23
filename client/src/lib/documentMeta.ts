import { useEffect } from "react";

function upsertMeta(
  selector: string,
  attribute: "name" | "property",
  key: string,
  content: string,
  touched?: Array<HTMLMetaElement | HTMLLinkElement>
) {
  let element = document.head.querySelector<HTMLMetaElement>(selector);
  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }
  element.setAttribute("content", content);
  touched?.push(element);
  return element;
}

function upsertCanonical(href: string, touched?: Array<HTMLMetaElement | HTMLLinkElement>) {
  let element = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!element) {
    element = document.createElement("link");
    element.setAttribute("rel", "canonical");
    document.head.appendChild(element);
  }
  element.setAttribute("href", href);
  touched?.push(element);
  return element;
}

export function siteOrigin(): string {
  return typeof window === "undefined" ? "" : window.location.origin;
}

/** Absolute canonical URL for a path on the current origin. */
export function canonicalFor(path: string): string {
  return `${siteOrigin()}${path.startsWith("/") ? path : `/${path}`}`;
}

/**
 * Lightweight document metadata without an extra dependency. Sets the title,
 * meta description, a self-referencing canonical (defaults to the current
 * path, so filtered listing URLs canonicalise to the clean page) and the
 * Open Graph / Twitter tags. Pages rendered with data (vehicle, article)
 * use react-helmet-async directly and set the same tags with richer values.
 */
export function useDocumentMeta(input: {
  title: string;
  description?: string;
  ogImage?: string | null;
  canonical?: string;
}) {
  const { title, description, ogImage } = input;
  const canonical = input.canonical ?? (typeof window === "undefined" ? "" : window.location.href);

  useEffect(() => {
    document.title = title;
    // Track every tag this hook writes so cleanup can remove them: without
    // this, og:image and friends leak from one page into the next (and
    // duplicate the tags Helmet pages set for themselves).
    const touched: Array<HTMLMetaElement | HTMLLinkElement> = [];

    if (description) {
      upsertMeta('meta[name="description"]', "name", "description", description, touched);
      upsertMeta('meta[property="og:description"]', "property", "og:description", description, touched);
      upsertMeta('meta[name="twitter:description"]', "name", "twitter:description", description, touched);
    }

    upsertMeta('meta[property="og:title"]', "property", "og:title", title, touched);
    upsertMeta('meta[name="twitter:title"]', "name", "twitter:title", title, touched);
    upsertMeta('meta[name="twitter:card"]', "name", "twitter:card", "summary_large_image", touched);

    if (canonical) {
      upsertCanonical(canonical.split(/[?#]/)[0] ?? canonical, touched);
      upsertMeta('meta[property="og:url"]', "property", "og:url", canonical.split(/[?#]/)[0] ?? canonical, touched);
    }

    if (ogImage) {
      const absolute = /^https?:\/\//i.test(ogImage) ? ogImage : canonicalFor(ogImage);
      upsertMeta('meta[property="og:image"]', "property", "og:image", absolute, touched);
      upsertMeta('meta[name="twitter:image"]', "name", "twitter:image", absolute, touched);
    }

    return () => {
      for (const element of touched) element.remove();
    };
  }, [title, description, ogImage, canonical]);
}

/** Resolves a page's SEO entry from the API, falling back to the supplied copy. */
export function usePageSeoEntry(
  pages: Array<{ path: string; title: string; description: string; ogImage: string | null }> | undefined,
  path: string,
  fallback: { title: string; description: string }
) {
  const entry = pages?.find((page) => page.path === path);
  useDocumentMeta({
    title: entry?.title || fallback.title,
    description: entry?.description || fallback.description,
    ogImage: entry?.ogImage ?? null,
    canonical: canonicalFor(path)
  });
}
