import "dotenv/config"; // must be first so every module sees env vars
import app from "./app.js";
import { connectDB } from "./config/db.js";
import { logger } from "./config/logger.js";
//Routes
import authRoutes from "./routes/user.routes.js"
import accountRoutes from "./routes/account.routes.js"
import transactionRoutes from "./routes/transactions.routes.js"
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js"
import { connectProducer } from "./config/kafka.js";

const PORT = process.env.PORT || 5000

app.get("/api/v1",(req,res)=>{
    res.send("Hello")
})

app.use("/api/v1/auth",authRoutes)
app.use("/api/v1/account",accountRoutes)
app.use("/api/v1/transaction",transactionRoutes)

// must be registered after all routes
app.use(notFoundHandler)
app.use(errorHandler)

process.on("unhandledRejection", (err) => {
    logger.fatal({ err }, "Unhandled promise rejection")
    process.exit(1)
})
process.on("uncaughtException", (err) => {
    logger.fatal({ err }, "Uncaught exception")
    process.exit(1)
})

// connect to DB first, then accept traffic
await connectDB()
app.listen(PORT, () => {
    // connectProducer()
    logger.info(`Server running on port ${PORT}`)
})
