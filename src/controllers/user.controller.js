import { loginService, registerService } from "../service/auth.service.js";
import { getRequestContext } from "../service/audit.service.js";

export const register = async (req, res) => {
  const { user, accessToken } = await registerService(
    req.body,
    getRequestContext(req),
  );
  res.cookie("accessToken", accessToken, {
    httpOnly: true, // JS can't read it (XSS protection)
    secure: process.env.NODE_ENV === "production", // HTTPS only in prod
    sameSite: "strict", // CSRF protection ("none" + secure if frontend is on another domain)
    maxAge: 24 * 60 * 60 * 1000, // 1 day, match JWT expiry
  });
  return res.status(201).json({
    success: true,
    message: "User registered successfully",
    data: { user },
  });
};

// login controller
export const login = async(req,res)=>{
  const { user, accessToken } = await loginService(
    req.body,
    getRequestContext(req),
  );
    res.cookie("accessToken", accessToken, {
    httpOnly: true, // JS can't read it (XSS protection)
    secure: process.env.NODE_ENV === "production", // HTTPS only in prod
    sameSite: "strict", // CSRF protection ("none" + secure if frontend is on another domain)
    maxAge: 24 * 60 * 60 * 1000, // 1 day, match JWT expiry
  });
  return res.status(201).json({
    success: true,
    message: "User registered successfully",
    data: { user },
  });
}