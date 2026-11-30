/**
 * Verifiable, Independent, Privacy-First Analytics Integration (Step 1).
 *
 * Replaces all synthetic counters, fixed 3.85x multipliers, and fabricated
 * institutional attributions with consent-gated official providers:
 *   1. Google Analytics 4 (GA4 — gtag.js, requires explicit KVKK/GDPR analytics consent)
 *   2. Plausible Analytics (cookieless privacy-first analytics)
 *   3. Umami Analytics (self-hosted / cloud privacy-first analytics)
 *   4. Google Search Console (verified via /google5d3436c931b6024c.html & meta tag)
 */

export interface VerifiableAnalyticsConfig {
  ga4MeasurementId: string;
  plausibleDomain: string;
  plausibleScriptUrl: string;
  umamiWebsiteId: string;
  umamiScriptUrl: string;
  gscVerificationToken: string;
  gscVerificationFile: string;
}

const STORAGE_KEY = 'sciphil_verifiable_analytics_cfg_v1';

const envMeta =
  typeof import.meta !== 'undefined'
    ? (import.meta as unknown as { env?: Record<string, string | undefined> }).env || {}
    : {};

export function getDefaultVerifiableAnalyticsConfig(): VerifiableAnalyticsConfig {
  return {
    ga4MeasurementId: (envMeta.VITE_GA4_MEASUREMENT_ID || '').trim(),
    plausibleDomain: (envMeta.VITE_PLAUSIBLE_DOMAIN || '').trim(),
    plausibleScriptUrl: (
      envMeta.VITE_PLAUSIBLE_SCRIPT_URL || 'https://plausible.io/js/script.js'
    ).trim(),
    umamiWebsiteId: (envMeta.VITE_UMAMI_WEBSITE_ID || '').trim(),
    umamiScriptUrl: (
      envMeta.VITE_UMAMI_SCRIPT_URL || 'https://cloud.umami.is/script.js'
    ).trim(),
    gscVerificationToken: '5d3436c931b6024c',
    gscVerificationFile: '/google5d3436c931b6024c.html',
  };
}

export function loadVerifiableAnalyticsConfig(): VerifiableAnalyticsConfig {
  const defaults = getDefaultVerifiableAnalyticsConfig();
  if (typeof window === 'undefined') return defaults;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<VerifiableAnalyticsConfig>;
    return {
      ...defaults,
      ga4MeasurementId: (parsed.ga4MeasurementId ?? defaults.ga4MeasurementId).trim(),
      plausibleDomain: (parsed.plausibleDomain ?? defaults.plausibleDomain).trim(),
      plausibleScriptUrl: (parsed.plausibleScriptUrl ?? defaults.plausibleScriptUrl).trim(),
      umamiWebsiteId: (parsed.umamiWebsiteId ?? defaults.umamiWebsiteId).trim(),
      umamiScriptUrl: (parsed.umamiScriptUrl ?? defaults.umamiScriptUrl).trim(),
    };
  } catch {
    return defaults;
  }
}

export function saveVerifiableAnalyticsConfig(
  cfg: Partial<VerifiableAnalyticsConfig>
): VerifiableAnalyticsConfig {
  const merged = { ...loadVerifiableAnalyticsConfig(), ...cfg };
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
    } catch {
      // Ignore storage quota / private mode errors
    }
  }
  return merged;
}

export function isValidGa4Id(id: string): boolean {
  return /^G-[A-Z0-9]{6,16}$/i.test(id.trim());
}

export function isValidUuidOrId(id: string): boolean {
  return /^[a-z0-9-]{8,64}$/i.test(id.trim());
}

/**
 * Dynamically mounts or removes GA4, Plausible, and Umami scripts strictly
 * according to the user's KVKK/GDPR analytics consent preference.
 * Zero pre-consent third-party tracking scripts are ever loaded.
 */
export function syncVerifiableAnalyticsScripts(
  consentGranted: boolean,
  config: VerifiableAnalyticsConfig = loadVerifiableAnalyticsConfig()
): {
  ga4Active: boolean;
  plausibleActive: boolean;
  umamiActive: boolean;
} {
  if (typeof document === 'undefined') {
    return { ga4Active: false, plausibleActive: false, umamiActive: false };
  }

  const removeById = (id: string) => {
    const el = document.getElementById(id);
    if (el && el.parentNode) el.parentNode.removeChild(el);
  };

  if (!consentGranted) {
    removeById('sciphil-ga4-loader');
    removeById('sciphil-ga4-init');
    removeById('sciphil-plausible-loader');
    removeById('sciphil-umami-loader');
    return { ga4Active: false, plausibleActive: false, umamiActive: false };
  }

  let ga4Active = false;
  let plausibleActive = false;
  let umamiActive = false;

  // 1. Google Analytics 4 (GA4) — only if valid Measurement ID configured
  if (isValidGa4Id(config.ga4MeasurementId)) {
    const mid = config.ga4MeasurementId.trim().toUpperCase();
    if (!document.getElementById('sciphil-ga4-loader')) {
      const s = document.createElement('script');
      s.id = 'sciphil-ga4-loader';
      s.async = true;
      s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(mid)}`;
      document.head.appendChild(s);

      const init = document.createElement('script');
      init.id = 'sciphil-ga4-init';
      init.textContent = `
        window.dataLayer = window.dataLayer || [];
        function gtag(){dataLayer.push(arguments);}
        gtag('js', new Date());
        gtag('config', '${mid}', { anonymize_ip: true, allow_google_signals: false });
      `;
      document.head.appendChild(init);
    }
    ga4Active = true;
  } else {
    removeById('sciphil-ga4-loader');
    removeById('sciphil-ga4-init');
  }

  // 2. Plausible Analytics — cookieless independent analytics
  if (config.plausibleDomain && /^https:\/\/[a-z0-9.-]+\//i.test(config.plausibleScriptUrl)) {
    if (!document.getElementById('sciphil-plausible-loader')) {
      const p = document.createElement('script');
      p.id = 'sciphil-plausible-loader';
      p.defer = true;
      p.setAttribute('data-domain', config.plausibleDomain.trim());
      p.src = config.plausibleScriptUrl.trim();
      document.head.appendChild(p);
    }
    plausibleActive = true;
  } else {
    removeById('sciphil-plausible-loader');
  }

  // 3. Umami Analytics — open-source privacy-first analytics
  if (
    isValidUuidOrId(config.umamiWebsiteId) &&
    /^https:\/\/[a-z0-9.-]+\//i.test(config.umamiScriptUrl)
  ) {
    if (!document.getElementById('sciphil-umami-loader')) {
      const u = document.createElement('script');
      u.id = 'sciphil-umami-loader';
      u.defer = true;
      u.setAttribute('data-website-id', config.umamiWebsiteId.trim());
      u.src = config.umamiScriptUrl.trim();
      document.head.appendChild(u);
    }
    umamiActive = true;
  } else {
    removeById('sciphil-umami-loader');
  }

  return { ga4Active, plausibleActive, umamiActive };
}
