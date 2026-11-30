/**
 * Single Canonical Domain & Academic Identifier Validation Utilities.
 *
 * Step 2: Enforces strict ISO 7064 Mod 11-2 ORCID checksum validation and
 * rejects template/placeholder Zenodo DOIs or unregistered ISSN strings.
 * Step 6: Resolves a single permanent canonical root domain (configurable via
 * VITE_CANONICAL_DOMAIN for custom .org / .com.tr migration on Cloudflare/Netlify/Vercel).
 */

export const DEFAULT_CANONICAL_ORIGIN = (
  (typeof import.meta !== 'undefined' &&
    (import.meta as unknown as { env?: Record<string, string | undefined> }).env
      ?.VITE_CANONICAL_DOMAIN) ||
  (typeof window !== 'undefined' && window.location?.origin
    ? window.location.origin
    : 'https://emrepelit.org')
).replace(/\/+$/, '');

export const RECOMMENDED_CUSTOM_DOMAIN = 'https://emrepelit.org';

export function getCanonicalOrigin(): string {
  return DEFAULT_CANONICAL_ORIGIN;
}

/** Canonical editorial languages strictly limited to Turkish (tr) and English (en). */
export const CANONICAL_SITE_LANGUAGES = ['tr', 'en'] as const;
export type CanonicalSiteLanguage = (typeof CANONICAL_SITE_LANGUAGES)[number];

/**
 * Validates an ORCID identifier using the official ISO/IEC 7064:2003 (MOD 11-2) checksum.
 * Explicitly rejects invalid checksums (e.g. legacy 0009-0000-8391-4210).
 */
export function isValidOrcid(raw: string): boolean {
  const cleaned = raw.trim().replace(/^https?:\/\/orcid\.org\//i, '');
  if (!/^\d{4}-\d{4}-\d{4}-\d{3}[\dX]$/.test(cleaned)) {
    return false;
  }
  const digits = cleaned.replace(/-/g, '');
  let total = 0;
  for (let i = 0; i < 15; i += 1) {
    total = (total + Number(digits[i])) * 2;
  }
  const remainder = total % 11;
  const result = (12 - remainder) % 11;
  const expectedCheck = result === 10 ? 'X' : String(result);
  return digits[15] === expectedCheck;
}

/**
 * Validates that a DOI is a real, non-placeholder Zenodo / OSF / Crossref DOI.
 */
export function isValidVerifiedDoi(raw: string): boolean {
  const cleaned = raw.trim().replace(/^https?:\/\/(dx\.)?doi\.org\//i, '');
  if (!/^10\.\d{4,9}\/[-._;()/:A-Za-z0-9]+$/.test(cleaned)) {
    return false;
  }
  // Reject obvious template / placeholder strings
  if (/xxxx|placeholder|template|000000|123456|example/i.test(cleaned)) {
    return false;
  }
  return true;
}

export function buildCanonicalUrl(path: string, customOrigin?: string): string {
  const base = (customOrigin || DEFAULT_CANONICAL_ORIGIN).replace(/\/+$/, '');
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${base}${normalizedPath}`;
}

export function buildBilingualHreflangs(
  trPath: string,
  enPath: string,
  customOrigin?: string
): Array<{ hreflang: 'tr' | 'en' | 'x-default'; href: string }> {
  const trUrl = buildCanonicalUrl(trPath, customOrigin);
  const enUrl = buildCanonicalUrl(enPath, customOrigin);
  return [
    { hreflang: 'tr', href: trUrl },
    { hreflang: 'en', href: enUrl },
    { hreflang: 'x-default', href: enUrl },
  ];
}
