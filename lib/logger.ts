type LogLevel = "debug" | "info" | "warn" | "error";

interface LogEntry {
  timestamp: string;
  level: LogLevel;
  message: string;
  context?: Record<string, unknown>;
  service?: string;
  environment?: string;
}

const DEFAULT_SERVICE = "nextjs-app";

function formatLog(entry: LogEntry): string {
  return JSON.stringify(entry);
}

function createLogger(service: string = DEFAULT_SERVICE) {
  const environment = process.env.NODE_ENV || "development";

  const log = (level: LogLevel, message: string, context?: Record<string, unknown>) => {
    const entry: LogEntry = {
      timestamp: new Date().toISOString(),
      level,
      message,
      context,
      service,
      environment,
    };

    if (level === "error") {
      console.error(formatLog(entry));
    } else if (level === "warn") {
      console.warn(formatLog(entry));
    } else if (level === "info") {
      console.log(formatLog(entry));
    } else {
      if (environment === "development") {
        console.debug(formatLog(entry));
      }
    }
  };

  return {
    debug: (message: string, context?: Record<string, unknown>) => log("debug", message, context),
    info: (message: string, context?: Record<string, unknown>) => log("info", message, context),
    warn: (message: string, context?: Record<string, unknown>) => log("warn", message, context),
    error: (message: string, context?: Record<string, unknown>) => log("error", message, context),
  };
}

export const logger = createLogger();

export default createLogger;
