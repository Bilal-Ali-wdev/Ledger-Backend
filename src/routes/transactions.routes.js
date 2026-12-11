import express from "express"
import { authGuard, systemUserGuard } from "../middleware/auth.middleware.js"
import { validate } from "../middleware/validate.js"
import { transactionValidation } from "../validations/transactions.validation.js"
import { createInitialFundTransactions, createTranscations } from "../controllers/transaction.controller.js"

const router = express.Router()

router.post("/",authGuard,validate(transactionValidation),createTranscations)
router.post("/create-initial-fund-transfer",authGuard,systemUserGuard,createInitialFundTransactions)

export default router