import AuditLog from "../models/auditLogModel.js";

// Fire-and-forget audit log write - failures here should never break the
// actual request, so errors are swallowed (and logged to the console).
export const logAction = async (req, action, details = "") => {
  try {
    await AuditLog.create({
      user: req.user?._id,
      action,
      details,
      ipAddress: req.ip,
    });
  } catch (err) {
    console.error("Failed to write audit log:", err.message);
  }
};
