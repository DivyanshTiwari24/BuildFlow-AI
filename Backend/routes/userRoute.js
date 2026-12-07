//finding current user by calling userController function ,
import express from "express"
import {getCurrentUser } from "../controller/userController.js"
import isAuth from "../middleware/isAuthMiddleware.js"

const userRouter = express.Router()

userRouter.get("/me",isAuth,getCurrentUser)



export default userRouter   