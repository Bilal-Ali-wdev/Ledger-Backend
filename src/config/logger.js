import pino from "pino";

const isProd = process.env.NODE_ENV === "production";

export const logger = pino({
  level: process.env.LOG_LEVEL || (isProd ? "info" : "debug"),
  base: { service: "ledger-api" },
  timestamp: pino.stdTimeFunctions.isoTime,
  // never print secrets, even by accident
  redact: {
    paths: [
      "password",
      "*.password",
      "req.body.password",
      "req.headers.authorization",
      "req.headers.cookie",
    ],
    censor: "[REDACTED]",
  },
  // pretty, colored output in dev; raw JSON in prod (for log aggregators)
  ...(!isProd && {
    transport: {
      target: "pino-pretty",
      options: {
        colorize: true,
        translateTime: "SYS:yyyy-mm-dd HH:MM:ss",
        ignore: "pid,hostname,service",
      },
    },
  }),
});
