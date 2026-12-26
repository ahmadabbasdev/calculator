/**
 * Google Consent Mode v2 helpers for GA4.
 * Defaults keep storage denied; Accept only grants analytics_storage.
 */

export type GtagConsentState = "granted" | "denied";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    __calcdailyGaInit?: () => void;
    __calcdailyGaStarted?: boolean;
    [key: `ga-disable-${string}`]: boolean | undefined;
  }
}

const DENIED_DEFAULT = {
  analytics_storage: "denied",
  ad_storage: "denied",
  ad_user_data: "denied",
  ad_personalization: "denied",
} as const;

/** Push Consent Mode update when gtag is available (queued via dataLayer stub if needed). */
export function updateGtagAnalyticsConsent(status: GtagConsentState): void {
  if (typeof window === "undefined") return;

  const analytics_storage = status === "granted" ? "granted" : "denied";

  if (typeof window.gtag === "function") {
    window.gtag("consent", "update", { analytics_storage });
    return;
  }

  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push([
    "consent",
    "update",
    { analytics_storage },
  ]);
}

/**
 * Start GA if the bootstrap skipped it (first page was a no-analytics path and
 * the visitor then navigated client-side to an allowed page). No-op otherwise.
 */
export function initGtagIfNeeded(): void {
  if (typeof window === "undefined") return;
  window.__calcdailyGaInit?.();
}

/**
 * Inline bootstrap (Consent Mode v2, advanced):
 * 1. stub gtag; 2. default consent denied (+ wait_for_update);
 * 3. restore a prior Accept from localStorage; 4. js + config; 5. load gtag.js.
 * On no-analytics paths none of 2–5 runs and gtag.js is never requested;
 * `window.__calcdailyGaInit` runs them later if the visitor navigates to an
 * allowed page.
 */
export function buildGtagConsentBootstrap(
  gaId: string,
  consentStorageKey: string,
  noAnalyticsPaths: readonly string[],
): string {
  return `
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
window.gtag = gtag;
window.__calcdailyGaInit = function () {
  if (window.__calcdailyGaStarted) return;
  window.__calcdailyGaStarted = true;
  gtag('consent', 'default', ${JSON.stringify({
    ...DENIED_DEFAULT,
    wait_for_update: 500,
  })});
  try {
    if (navigator.globalPrivacyControl === true) {
      gtag('consent', 'update', { analytics_storage: 'denied' });
    } else {
      var raw = localStorage.getItem(${JSON.stringify(consentStorageKey)});
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && parsed.status === 'granted') {
          gtag('consent', 'update', { analytics_storage: 'granted' });
        }
      }
    }
  } catch (e) {}
  gtag('js', new Date());
  gtag('config', ${JSON.stringify(gaId)}, {
    send_page_view: false,
    allow_google_signals: false,
    allow_ad_personalization_signals: false
  });
  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(${JSON.stringify(gaId)});
  document.head.appendChild(s);
};
(function () {
  var p = location.pathname;
  var blocked = ${JSON.stringify(noAnalyticsPaths)}.some(function (x) {
    return p === x || p.indexOf(x + '/') === 0;
  });
  if (blocked) {
    window[${JSON.stringify(`ga-disable-${gaId}`)}] = true;
  } else {
    window.__calcdailyGaInit();
  }
})();
`.trim();
}
