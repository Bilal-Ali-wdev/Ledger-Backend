import express from "express"
import { authGuard } from "../middleware/auth.middleware.js"
import { createAccount } from "../controllers/account.controller.js"
const router  = express.Router()

//create account routes
router.post("/",authGuard,createAccount)

export default router