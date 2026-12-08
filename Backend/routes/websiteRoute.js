import express from "express"
import isAuth from "../middleware/isAuthMiddleware.js"
import { generateWebsite, getWebsiteById, changes, gettAll, deploy, getBySlug } from "../controller/webController.js"

const websiteRouter = express.Router()

websiteRouter.post("/generate", isAuth, generateWebsite)
websiteRouter.get("/get-by-id/:id", isAuth, getWebsiteById)
websiteRouter.post("/update/:id", isAuth, changes)
websiteRouter.get("/get-all", isAuth, gettAll)
websiteRouter.get("/deploy/:id", isAuth, deploy)
websiteRouter.get("/get-by-slug/:slug", getBySlug);

export default websiteRouter
