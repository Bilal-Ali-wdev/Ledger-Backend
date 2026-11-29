import mongoose from "mongoose";

export const AUDIT_ACTIONS = Object.freeze({
  USER_REGISTERED: "USER_REGISTERED",
  USER_REGISTER_FAILED: "USER_REGISTER_FAILED",
  USER_LOGIN: "USER_LOGIN",
  USER_LOGIN_FAILED: "USER_LOGIN_FAILED",
  USER_LOGOUT: "USER_LOGOUT",
  USER_UPDATED: "USER_UPDATED",
  PASSWORD_CHANGED: "PASSWORD_CHANGED",
});

const auditLogSchema = new mongoose.Schema(
  {
    // WHO performed the action (null for anonymous / failed attempts)
    actor: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null, index: true },
    actorEmail: { type: String, lowercase: true, trim: true, default: null },

    // WHAT happened
    action: { type: String, enum: Object.values(AUDIT_ACTIONS), required: true, index: true },
    status: { type: String, enum: ["SUCCESS", "FAILURE"], required: true },
    description: { type: String, trim: true },

    // ON WHAT (the affected record)
    resource: {
      type: { type: String, default: null }, // e.g. "User"
      id: { type: mongoose.Schema.Types.ObjectId, default: null },
    },

    // FROM WHERE
    ip: { type: String, default: null },
    userAgent: { type: String, default: null },
    requestId: { type: String, default: null },

    // anything extra (reason for failure, changed fields, ...) — never secrets
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  {
    // WHEN — only createdAt; audit logs are append-only, never updated
    timestamps: { createdAt: true, updatedAt: false },
    versionKey: false,
  }
);

auditLogSchema.index({ createdAt: -1 });
auditLogSchema.index({ actor: 1, createdAt: -1 });

// make the collection append-only at the application level
const blockMutation = function () {
  throw new Error("Audit logs are immutable");
};
auditLogSchema.pre(["updateOne", "updateMany", "findOneAndUpdate", "replaceOne"], blockMutation);

export const AuditLog = mongoose.model("AuditLog", auditLogSchema);
