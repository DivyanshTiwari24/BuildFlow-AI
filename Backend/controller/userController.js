import { generatesponse } from "../config/openRouter.js";
import extract from "../utils/extractJSON.js";

export const getCurrentUser = async (req,res) => {
    try {
        if(!req.user) return res.json({message:"User not found"})
        return res.json(req.user);
        
    } catch (error) {
        res.status(500).json({message:`error in userController ${error}`})
    }
} 

