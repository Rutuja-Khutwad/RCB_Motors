import { pino } from "pino";
import { env } from "../env.js";

export const logger = pino({
  level: env.LOG_LEVEL,
  base: { service: "rcb-motors-api" },
  // Defence in depth: serializers below already drop headers/bodies, and
  // this redacts those keys if they ever reach a log object another way.
  redact: [
    "req.headers.authorization",
    "req.headers.cookie",
    'res.headers["set-cookie"]'
  ],
  // Short logs: never dump request/response headers, query strings, params,
  // bodies or remote addresses. A normal request logs as one compact line.
  serializers: {
    req: (value: unknown) => {
      const req = value as { method?: string; url?: unknown };
      return {
        method: req.method,
        url: typeof req.url === "string" ? (req.url.split("?")[0] ?? "") : req.url
      };
    },
    res: (value: unknown) => {
      const res = value as { statusCode?: number };
      return { statusCode: res.statusCode };
    },
    err: (value: unknown) => {
      const err = value as { name?: unknown; type?: unknown; message?: unknown; stack?: unknown };
      // Keep the stack: errors and failed logins must stay diagnosable, while
      // the rest of the error object (which can carry request data) is dropped.
      return { type: err.type ?? err.name, message: err.message, stack: err.stack };
    }
  },
  ...(env.NODE_ENV === "production"
    ? {}
    : {
        transport: {
          target: "pino-pretty",
          options: {
            colorize: true,
            singleLine: true,
            // SYS: prefix = local system time zone (see pino-pretty docs),
            // so dev timestamps match the local clock instead of UTC.
            translateTime: "SYS:HH:MM:ss",
            ignore: "pid,hostname,service"
          }
        }
      })
});
