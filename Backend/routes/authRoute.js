import express from "express"
import { googleAuth, login, logout, register } from "../controller/authController.js"

const authRouter = express.Router()

authRouter.post("/register", register)
authRouter.post("/login", login)
authRouter.post("/google",googleAuth)
authRouter.get("/logout",logout)

export default authRouter   