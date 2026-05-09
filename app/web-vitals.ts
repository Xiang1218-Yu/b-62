import type { Metric } from "web-vitals";

export function reportWebVitals(metric: Metric) {
  console.log(`[Web Vitals] ${metric.name}:`, metric);

  if (typeof window !== "undefined" && (window as any).gtag) {
    (window as any).gtag("event", metric.name, {
      event_category: "Web Vitals",
      event_label: metric.id,
      value: Math.round(
        metric.name === "CLS" ? metric.value * 1000 : metric.value
      ),
    });
  }
}

export function sendToAnalytics(metric: Metric) {
  if (process.env.NEXT_PUBLIC_SENTRY_DSN) {
    console.log(`[Analytics] Web Vital:`, metric);
  }
}
