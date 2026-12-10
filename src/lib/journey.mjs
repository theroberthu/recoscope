export const MEASUREMENT_VERSION = "journey_v1";
export const AUDIENCE_COOKIE = "recoscope_audience";
export const AUDIENCES = ["visitor", "staff", "qa"];
export const SESSION_KEY = "recoscope_journey_v1";
const MAX_AGE = 30 * 60 * 1000;
export function safeLabel(value, max = 100) {
  return typeof value === "string" && /^[a-zA-Z0-9 _./:#?&=%+–-]+$/.test(value) ? value.slice(0, max) : "";
}
export function safePath(value) {
  if (typeof value !== "string" || !value) return "";
  try {
    const url = new URL(value, "https://www.getrecoscope.com");
    if (url.origin !== "https://www.getrecoscope.com") return "";
    if (!/^[a-zA-Z0-9/-]{1,180}$/.test(url.pathname)) return "";
    const period = url.searchParams.get("period");
    return url.pathname + (period && /^\d{4}-\d{2}-[A-Z]$/.test(period) ? `?period=${period}` : "");
  } catch { return ""; }
}
export function readAudience(cookie = "") {
  const value = cookie.split(";").map(s => s.trim()).find(s => s.startsWith(AUDIENCE_COOKIE + "="))?.split("=")[1];
  return value && AUDIENCES.includes(value) ? value : "visitor";
}
export function cleanCampaign(search) {
  const query = new URLSearchParams(search);
  return Object.fromEntries(["utm_source", "utm_medium", "utm_campaign", "utm_content"].flatMap(key => {
    const value = query.get(key);
    return value && /^[a-zA-Z0-9_-]{1,100}$/.test(value) ? [[key, value]] : [];
  }));
}
export function cleanSession(value, now = Date.now()) {
  if (!value || typeof value !== "object" || !Number.isFinite(value.last_seen) || now - value.last_seen > MAX_AGE || now < value.last_seen) return null;
  return {
    landing_path: safePath(value.landing_path),
    ...cleanCampaign(new URLSearchParams(value).toString()),
    referrer_host: typeof value.referrer_host === "string" && /^[a-z0-9.-]{1,100}$/.test(value.referrer_host) ? value.referrer_host : "",
    entry_element: safeLabel(value.entry_element), entry_path: safePath(value.entry_path), last_seen: now,
  };
}
export function sanitizeLeadMeasurement(value, audience = "visitor") {
  const input = value && typeof value === "object" && !Array.isArray(value) ? value : {};
  return {
    measurement_version: input.measurement_version === MEASUREMENT_VERSION ? MEASUREMENT_VERSION : "unavailable",
    audience_type: AUDIENCES.includes(audience) ? audience : "visitor",
    landing_path: safePath(input.landing_path), entry_element: safeLabel(input.entry_element), entry_path: safePath(input.entry_path),
    referrer_host: typeof input.referrer_host === "string" && /^[a-z0-9.-]{1,100}$/.test(input.referrer_host) ? input.referrer_host : "",
    campaign: cleanCampaign(new URLSearchParams(input.campaign || {}).toString()),
  };
}
export function eventParameters(params = {}, audience = "visitor") {
  const allowed = ["ui_element", "destination_path", "section_id", "category_slug", "period", "video_id", "poll_id", "category", "field"];
  // UI context must not overwrite acquisition source or medium.
  const input = { ...params, ui_element: params.ui_element || params.source };
  const clean = Object.fromEntries(allowed.flatMap(key => {
    const value = key === "destination_path" ? safePath(input[key]) : safeLabel(input[key]);
    return value ? [[key, value]] : [];
  }));
  return { ...clean, measurement_version: MEASUREMENT_VERSION, audience_type: AUDIENCES.includes(audience) ? audience : "visitor", ...(audience === "qa" ? { debug_mode: true } : {}) };
}

const COMPARISON_ARTICLES = new Set([
  "/blog/asics-vs-brooks-running-shoes-ai-recommendations",
  "/blog/braun-series-6-vs-panasonic-arc5",
  "/blog/braun-vs-philips-norelco-ai-recommendations",
  "/blog/levoit-vs-coway-ai-air-purifier-recommendations",
  "/blog/optimum-nutrition-vs-transparent-labs-ai-recommendations",
]);

// Existing editorial product references only. Ignore arbitrary outbound
// links and never send a retailer URL, query string, or referral token.
const PRODUCT_LINKS = new Map([
  ["business.walmart.com/ip/Braun-Series-6-6072cc-Men-s-Electric-Shaver-and-Precision-Trimmer-Blue/885604949", "walmart_braun_6072cc"],
  ["www.walmart.com/ip/885604949", "walmart_braun_6072cc"],
  ["www.newegg.com/p/10P-01M7-000P6", "newegg_braun_7127cs"],
  ["shop.panasonic.com/products/arc3-3-blade-mens-electric-shaver", "panasonic_arc3_es_lt67_a"],
  ["shop.panasonic.com/products/arc5-5-blade-mens-electric-shaver", "panasonic_arc5_es_lv65_s"],
  ["www.target.com/p/-/A-89603674", "target_braun_5118s"],
  ["www.usa.philips.com/c-p/S7371_87/norelco-shaver-7300-wet-dry-electric-shaver-series-7000", "philips_norelco_s7371_87"],
  ["www.asics.co.in/1011b974-250-novablast-5.html", "asics_novablast_5"],
  ["www.brooksrunning.com/en_us/mens/shoes/road-running-shoes/ghost-18/110493.html", "brooks_ghost_18"],
]);

export function comparisonKind(page) {
  const path = safePath(page);
  if (COMPARISON_ARTICLES.has(path)) return "article";
  return /^\/prompts\/[a-z0-9-]+$/.test(path) ? "prompt" : "";
}

/** @returns {{ event: string, params: Record<string, string> } | null} */
export function comparisonClick(page, href, placement) {
  const kind = comparisonKind(page);
  if (!kind || typeof href !== "string" || !href) return null;
  try {
    const target = new URL(href, "https://www.getrecoscope.com");
    if (target.protocol !== "https:" || target.username || target.password) return null;
    if (target.origin === "https://www.getrecoscope.com" && target.pathname === "/audit") {
      return { event: "comparison_audit_click", params: {
        ui_element: safeLabel(placement) || `comparison_${kind}_audit`, destination_path: "/audit",
      }};
    }
    const product = PRODUCT_LINKS.get(target.host + target.pathname);
    return product ? { event: "comparison_product_click", params: { ui_element: product } } : null;
  } catch { return null; }
}

export function comparisonAuditArrival(page, previous, referrer, navigationType) {
  if (safePath(page) !== "/audit") return null;
  if (!previous && ["reload", "back_forward"].includes(navigationType)) return null;
  const from = safePath(previous || referrer);
  return comparisonKind(from) ? { ui_element: `from_${from}`, destination_path: "/audit" } : null;
}
