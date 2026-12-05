import { AuditLog } from "../model/auditLog.model.js";
import { logger } from "../config/logger.js";
import { sendAuditLog } from "../config/kafka.js";
/** Pull who/where info from an Express request. */

export const AUDIT_TOPIC = "audit-logs";

export const getRequestContext = (req) => ({
  ip: req.ip || req.socket?.remoteAddress || null,
  userAgent: req.get?.("user-agent") || null,
  requestId: req.id || null,
});

/**
 * Write an audit entry to the DB and the terminal.
 * Never throws: a logging failure must not break the user's request.
 */
export const recordAudit = async ({
  action,
  status = "SUCCESS",
  actor = null,
  actorEmail = null,
  resource = {},
  description,
  metadata = {},
  context = {},
}) => {
  const entry = {
    action,
    status,
    actor,
    actorEmail,
    resource,
    description,
    metadata,
    ip: context.ip ?? null,
    userAgent: context.userAgent ?? null,
    requestId: context.requestId ?? null,
  };

  const level = status === "FAILURE" ? "warn" : "info";
  logger[level](
    { audit: { action, status, actor: actor?.toString?.() ?? actor, actorEmail, ip: entry.ip, requestId: entry.requestId } },
    description || action
  );

  try {
    await AuditLog.create(entry);
  } catch (err) {
    logger.error({ err, action }, "Failed to persist audit log");
  }
};
