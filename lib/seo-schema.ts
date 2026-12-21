const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://mingpromo.com").replace(/\/$/, "");

export function getSiteUrl(): string {
  return SITE_URL;
}

export function toAbsoluteUrl(pathOrUrl?: string | null): string {
  if (!pathOrUrl) return SITE_URL;
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  return `${SITE_URL}${pathOrUrl.startsWith("/") ? "" : "/"}${pathOrUrl}`;
}

export interface BreadcrumbItem {
  name: string;
  url: string;
}

export function buildOrganizationSchema(options?: {
  name?: string;
  description?: string;
  email?: string;
  phone?: string;
  address?: string;
  logo?: string;
  sameAs?: string[];
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: options?.name || "MING Media Promotion",
    url: SITE_URL,
    logo: toAbsoluteUrl(options?.logo || "/assets/logos/ming-footer-logo.png"),
    description:
      options?.description ||
      "Indonesia's integrated OOH, DOOH, transit, and experiential media ecosystem.",
    ...(options?.email || options?.phone
      ? {
          contactPoint: {
            "@type": "ContactPoint",
            contactType: "sales",
            ...(options?.email ? { email: options.email } : {}),
            ...(options?.phone ? { telephone: options.phone } : {}),
          },
        }
      : {}),
    ...(options?.address
      ? {
          address: {
            "@type": "PostalAddress",
            streetAddress: options.address,
            addressCountry: "ID",
          },
        }
      : {}),
    ...(options?.sameAs && options.sameAs.length > 0 ? { sameAs: options.sameAs } : {}),
  };
}

export function buildBreadcrumbSchema(items: BreadcrumbItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: toAbsoluteUrl(item.url),
    })),
  };
}

export function buildServiceSchema(options: {
  name: string;
  description: string;
  url: string;
  serviceType?: string;
  image?: string | null;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: options.name,
    description: options.description,
    url: toAbsoluteUrl(options.url),
    provider: {
      "@type": "Organization",
      name: "MING Media Promotion",
      url: SITE_URL,
    },
    areaServed: {
      "@type": "Country",
      name: "Indonesia",
    },
    ...(options.serviceType ? { serviceType: options.serviceType } : {}),
    ...(options.image ? { image: toAbsoluteUrl(options.image) } : {}),
  };
}

export function buildArticleSchema(options: {
  headline: string;
  description: string;
  url: string;
  datePublished?: string | Date | null;
  dateModified?: string | Date | null;
  authorName?: string | null;
  image?: string | null;
  type?: "BlogPosting" | "Article";
}) {
  const isoPublished = options.datePublished
    ? new Date(options.datePublished).toISOString()
    : undefined;
  const isoModified = options.dateModified
    ? new Date(options.dateModified).toISOString()
    : isoPublished;

  return {
    "@context": "https://schema.org",
    "@type": options.type || "BlogPosting",
    headline: options.headline,
    description: options.description,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": toAbsoluteUrl(options.url),
    },
    ...(isoPublished ? { datePublished: isoPublished } : {}),
    ...(isoModified ? { dateModified: isoModified } : {}),
    ...(options.image ? { image: [toAbsoluteUrl(options.image)] } : {}),
    author: {
      "@type": options.authorName ? "Person" : "Organization",
      name: options.authorName || "MING Media Promotion",
    },
    publisher: {
      "@type": "Organization",
      name: "MING Media Promotion",
      url: SITE_URL,
    },
  };
}

export function buildFaqSchema(items: Array<{ question: string; answer: string }>) {
  const valid = items.filter((item) => item.question.trim() && item.answer.trim());
  if (valid.length === 0) return null;

  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: valid.map((item) => ({
      "@type": "Question",
      name: item.question.trim(),
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer.trim(),
      },
    })),
  };
}

export function buildCollectionPageSchema(options: {
  name: string;
  description: string;
  url: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: options.name,
    description: options.description,
    url: toAbsoluteUrl(options.url),
    isPartOf: {
      "@type": "WebSite",
      name: "MING Media Promotion",
      url: SITE_URL,
    },
  };
}

export function buildContactPageSchema(options: {
  name: string;
  description: string;
  url: string;
  email?: string;
  phone?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    name: options.name,
    description: options.description,
    url: toAbsoluteUrl(options.url),
    mainEntity: {
      "@type": "Organization",
      name: "MING Media Promotion",
      url: SITE_URL,
      ...(options.email ? { email: options.email } : {}),
      ...(options.phone ? { telephone: options.phone } : {}),
    },
  };
}
