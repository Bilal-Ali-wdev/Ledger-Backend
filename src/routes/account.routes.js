import express from "express"
import { authGuard, systemUserGuard } from "../middleware/auth.middleware.js"
import { createAccount, displayAllAccounts, getMyBalance, memberAccDetail } from "../controllers/account.controller.js"
const router  = express.Router()

//create account routes
router.post("/",authGuard,createAccount)
//get account balance 
router.get("/get-balance",authGuard,getMyBalance)

// SYSTEM USER routes

router.post("/admin",authGuard,systemUserGuard,displayAllAccounts)
router.get("/admin/balance",authGuard,systemUserGuard,memberAccDetail)

export default router