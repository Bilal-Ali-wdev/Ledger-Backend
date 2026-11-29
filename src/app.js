import express from "express"
import { requestLogger } from "./middleware/requestLogger.js"

const app = express()

// so req.ip is the real client IP when behind a proxy / load balancer
app.set("trust proxy", 1)

app.use(requestLogger)
app.use(express.json())

export default app
