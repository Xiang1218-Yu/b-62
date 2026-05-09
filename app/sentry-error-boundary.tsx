import * as Sentry from "@sentry/nextjs";
import NextError from "next/error";
import React from "react";

export default function SentryErrorBoundary({
  error,
}: {
  error: Error & { digest?: string };
}) {
  React.useEffect(() => {
    Sentry.captureException(error);
  }, [error]);

  return <NextError statusCode={500} />;
}
