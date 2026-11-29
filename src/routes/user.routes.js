import express from "express"
import { validate } from "../middleware/validate.js"
import { registerSchema } from "../validations/auth.validation.js"
import { register } from "../controllers/user.controller.js"

const router = express.Router()

router.post("/register",validate(registerSchema),register)

export default router