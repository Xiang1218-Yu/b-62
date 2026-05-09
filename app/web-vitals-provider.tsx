"use client";

import { useEffect } from "react";
import { onCLS, onFID, onFCP, onLCP, onTTFB } from "web-vitals";

export default function WebVitalsProvider() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") {
      onCLS(console.log);
      onFID(console.log);
      onFCP(console.log);
      onLCP(console.log);
      onTTFB(console.log);
    }
  }, []);

  return null;
}
