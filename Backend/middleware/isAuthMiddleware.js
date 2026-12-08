//if we get token,then as we have associated token with mongo._id ,so we will find that id from token else we will return 
import jwt from "jsonwebtoken"
import User from "../models/usermodel.js"

const isAuth = async (req,res,next)=>{
    try {
        const authHeader = req.headers.authorization;
        const bearerToken = authHeader?.startsWith("Bearer ")
            ? authHeader.split(" ")[1]
            : null;

            
        const token = bearerToken || req.cookies?.ToKen;
        if(!token) return res.status(400).json({message:"token not found"})

        const decoded  =  jwt.verify(token,process.env.T_SECR)
        req.user = await User.findById(decoded.id)
        if (!req.user) return res.status(401).json({message:"User not found"})
        next()
    } catch (error) {
        return res.status(401).json({message:"Invalid token"})
    }
}
export default isAuth