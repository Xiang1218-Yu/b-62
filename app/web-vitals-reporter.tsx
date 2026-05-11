"use client";

import { useEffect } from "react";
import { reportWebVitals } from "./web-vitals";

export function WebVitalsReporter() {
  useEffect(() => {
    reportWebVitals();
  }, []);

  return null;
}
