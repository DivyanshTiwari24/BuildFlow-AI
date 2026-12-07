import express from "express";
import isAuth from "../middleware/isAuthMiddleware.js";
import { billing } from "../controller/billController.js";

const billRouter = express.Router();

billRouter.post("/", isAuth, billing);

export default billRouter; 