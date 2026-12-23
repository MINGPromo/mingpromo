export interface RedirectMapEntry {
  destinationPath: string;
  statusCode: 301 | 302;
}

export type RedirectMap = Record<string, RedirectMapEntry>;

const RESERVED_SOURCE_PREFIXES = [
  "/dashboard",
  "/api",
  "/login",
  "/_next",
  "/assets",
  "/uploads",
];

function extractPathname(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";

  if (/^https?:\/\//i.test(trimmed)) {
    try {
      return new URL(trimmed).pathname || "/";
    } catch {
      return trimmed;
    }
  }

  return trimmed.split(/[?#]/)[0] || "";
}

/**
 * Normalizes a source path into a lowercase pathname starting with `/`
 * and without a trailing slash (except root `/`).
 */
export function normalizeRedirectSourcePath(raw: string): string {
  const pathOnly = extractPathname(raw);
  if (!pathOnly) return "";

  const withLeadingSlash = pathOnly.startsWith("/") ? pathOnly : `/${pathOnly}`;
  const collapsed = withLeadingSlash.replace(/\/{2,}/g, "/");
  const withoutTrailing =
    collapsed.length > 1 ? collapsed.replace(/\/+$/, "") : collapsed;

  return withoutTrailing.toLowerCase();
}

/**
 * Normalizes a destination into either a clean internal path (`/path`)
 * or preserves a valid `http(s)://` URL.
 */
export function normalizeRedirectDestination(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";

  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }

  const withLeadingSlash = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  const collapsed = withLeadingSlash.replace(/\/{2,}/g, "/");
  if (collapsed.length > 1 && !collapsed.includes("?") && !collapsed.includes("#")) {
    return collapsed.replace(/\/+$/, "");
  }
  return collapsed;
}

export function normalizeRedirectStatusCode(raw: unknown): 301 | 302 {
  return Number(raw) === 302 ? 302 : 301;
}

export function validateRedirectRuleInput(input: {
  sourcePath: string;
  destinationPath: string;
  statusCode?: unknown;
}):
  | {
      ok: true;
      sourcePath: string;
      destinationPath: string;
      statusCode: 301 | 302;
    }
  | { ok: false; error: string } {
  const sourcePath = normalizeRedirectSourcePath(input.sourcePath);
  const destinationPath = normalizeRedirectDestination(input.destinationPath);
  const statusCode = normalizeRedirectStatusCode(input.statusCode);

  if (!sourcePath || sourcePath === "/") {
    return {
      ok: false,
      error: "Source path is required and cannot be root '/'.",
    };
  }

  if (
    RESERVED_SOURCE_PREFIXES.some(
      (prefix) => sourcePath === prefix || sourcePath.startsWith(`${prefix}/`)
    )
  ) {
    return {
      ok: false,
      error: `Source path cannot use reserved system prefix (${RESERVED_SOURCE_PREFIXES.join(", ")}).`,
    };
  }

  if (!destinationPath) {
    return { ok: false, error: "Destination URL or path is required." };
  }

  const comparableDestination = /^https?:\/\//i.test(destinationPath)
    ? normalizeRedirectSourcePath(destinationPath)
    : destinationPath.split(/[?#]/)[0].toLowerCase();

  if (comparableDestination === sourcePath) {
    return {
      ok: false,
      error: "Source path and destination path cannot be the same (redirect loop).",
    };
  }

  return {
    ok: true,
    sourcePath,
    destinationPath,
    statusCode,
  };
}
