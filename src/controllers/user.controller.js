import { registerService } from "../service/auth.service.js";
import { getRequestContext } from "../service/audit.service.js";

export const register = async (req, res) => {
  const user = await registerService(req.body, getRequestContext(req));

  return res.status(201).json({
    success: true,
    message: "User registered successfully",
    data: { user },
  });
};
