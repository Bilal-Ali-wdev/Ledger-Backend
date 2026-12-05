import express from "express"
import { validate } from "../middleware/validate.js"
import { loginSchema, registerSchema } from "../validations/auth.validation.js"
import { login, register } from "../controllers/user.controller.js"

const router = express.Router()

router.post("/register",validate(registerSchema),register)
router.post("/login",validate(loginSchema),login)

export default router