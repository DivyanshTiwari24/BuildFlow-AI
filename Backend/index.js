import express from "express"
const app = express()

import dotenv from "dotenv"
dotenv.config()

const port = process.env.PORT || 3030
import cors from "cors"

import connectDB from "./config/dbconfig.js"
import cookieParser from "cookie-parser"
import authRouter from "./routes/authRoute.js"
import userRouter from "./routes/userRoute.js"
import websiteRouter from "./routes/websiteRoute.js"

import { stripeWebhook } from "./controller/stripeWebhookController.js";
import billRouter from "./routes/billRoute.js";


app.post("/api/stripe/webhook", express.raw({ type: "application/json" }), stripeWebhook); //update

app.use(cookieParser())
app.use(express.json())
app.use(cors({
    origin: "https://buildflow-ai-1-egj1.onrender.com",
    credentials: true, //token not found error na aaye
}))
app.use("/api/billing", billRouter);

app.use("/api/auth", authRouter)
app.use("/api/user", userRouter)
app.use("/api/website", websiteRouter)
const startServer = async () => {
    try {
        await connectDB()
        app.listen(port, () => {
            console.log(`running at ${port}`)
        })
    } catch (error) {
        console.error("Server startup failed")
        process.exitCode = 1
    }
}

startServer()
