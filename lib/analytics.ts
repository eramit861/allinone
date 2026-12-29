export type AnalyticsEvent =
  | "form_submit"
  | "whatsapp_click"
  | "call_click"
  | "enquire_step_view"
  | "enquire_step_complete"
  | "enquire_estimate_view"
  | "enquire_submit";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

export function trackEvent(event: AnalyticsEvent, params?: Record<string, string>) {
  if (typeof window === "undefined" || typeof window.gtag !== "function") {
    return;
  }

  window.gtag("event", event, params ?? {});
}
