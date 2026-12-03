import { User } from "../model/user.model.js";
import { AUDIT_ACTIONS } from "../model/auditLog.model.js";
import { recordAudit } from "./audit.service.js";
import { ApiError } from "../utils/ApiError.js";
import jwt from "jsonwebtoken";

export const registerService = async (
  { name, email, password },req,res,
  context = {},
) => {
  const normalizedEmail = email.trim().toLowerCase();

  const existingUser = await User.exists({ email: normalizedEmail });
  if (existingUser) {
    // TODO: add here kafka
    await recordAudit({
      action: AUDIT_ACTIONS.USER_REGISTER_FAILED,
      status: "FAILURE",
      actorEmail: normalizedEmail,
      description: `Registration failed for ${normalizedEmail}: email already registered`,
      metadata: { reason: "EMAIL_TAKEN" },
      context,
    });
    throw ApiError.conflict("Email is already registered");
  }

  // Password is hashed by the pre("save") hook in the model.
  // A concurrent duplicate insert still fails with E11000 and is mapped to 409 by errorHandler.
  const user = await User.create({ name, email: normalizedEmail, password });
  //set access token and refresh token
  const accessToken = jwt.sign(
    { userId: user._id },
    process.env.JWT_ACCESS_SECRET,
    { expiresIn: process.env.JWT_ACCESS_SECRET_EXPIRES },
  );
  //save token in cookie
  // res.cookie("at256key1900",accessToken)
  await recordAudit({
    action: AUDIT_ACTIONS.USER_REGISTERED,
    actor: user._id, // self-registration: the new user is the actor
    actorEmail: user.email,
    resource: { type: "User", id: user._id },
    description: `New account created for ${user.email}`,
    metadata: { name: user.name },
    context,
  });

  return {user,accessToken}; // password stripped via schema toJSON transform
};
