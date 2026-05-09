import { onCLS, onINP, onLCP, onFCP, onTTFB } from "web-vitals";
import * as Sentry from "@sentry/nextjs";

type MetricName = "CLS" | "INP" | "LCP" | "FCP" | "TTFB";

interface VitalMetric {
  name: MetricName;
  value: number;
  rating: string;
  delta: number;
  navigationType: string;
}

function sendToAnalytics(metric: VitalMetric) {
  const body = JSON.stringify({
    name: metric.name,
    value: metric.value,
    rating: metric.rating,
    delta: metric.delta,
    navigationType: metric.navigationType,
    page: window.location.href,
    timestamp: Date.now(),
  });

  const url = "/api/vitals";
  if (navigator.sendBeacon) {
    navigator.sendBeacon(url, body);
  } else {
    fetch(url, { body, method: "POST", keepalive: true });
  }
}

function sendToSentry(metric: VitalMetric) {
  Sentry.setTag("web-vital", metric.name);
  Sentry.setMeasurement(metric.name, metric.value, "millisecond");
  if (metric.rating === "poor") {
    Sentry.captureMessage(`Web Vital ${metric.name} is poor: ${metric.value}`, "warning");
  }
}

function handleMetric(metric: VitalMetric) {
  sendToAnalytics(metric);
  sendToSentry(metric);
}

export function initWebVitals() {
  onCLS((m) => handleMetric(m as VitalMetric));
  onINP((m) => handleMetric(m as VitalMetric));
  onLCP((m) => handleMetric(m as VitalMetric));
  onFCP((m) => handleMetric(m as VitalMetric));
  onTTFB((m) => handleMetric(m as VitalMetric));
}
