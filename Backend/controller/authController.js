
import jwt from "jsonwebtoken"
import User from "../models/usermodel.js"

export const googleAuth = async (req,res)=>{
    try {
        //same spelling from schema
        const {Name,email,avatar} = req.body
        if(!email) return res.status(400).json({message:"email is Req"})

        let user = await User.findOne({email})
        if(!user) {
            user = await User.create({Name,email,avatar})
        }

        const token = await jwt.sign({id : user._id },process.env.T_SECR,{expiresIn:"4d"})
        res.cookie("ToKen",token,{secure:false,sameSite:"strict",httpOnly:true,maxAge:7*24*60*60*1000})

        return res.status(200).json(user)

    } catch (error) {
        console.log(error);
        res.status(400).json({Message:`signup err {error}`})
        
    }
}    

export const logout = async (req,res)=>{
    try {
        res.clearCookie("ToKen",{secure:false,sameSite:"strict",httpOnly:true})
        return res.status(200).json({message:"Logged out"})
    } 
catch (error) {
    console.log(error)
    return res.status(500).json({message:"Logout failed"})
}
}