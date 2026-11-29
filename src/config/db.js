import mongoose from "mongoose"
import { logger } from "./logger.js"

export const connectDB = async()=>{
    try {
        const con = await mongoose.connect(`${process.env.MONGODB_URI}/${process.env.CLUSTER_NAME}`);
        logger.info(`MongoDB connected: ${con.connection.host}`)
    } catch (error) {
        logger.fatal({ err: error }, "MongoDB connection failed")
        process.exit(1)
    }
}
