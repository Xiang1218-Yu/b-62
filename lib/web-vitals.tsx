"use client";

import { useEffect } from "react";
import { initWebVitals } from "@/lib/vitals";

export function WebVitals() {
  useEffect(() => {
    initWebVitals();
  }, []);

  return null;
}
