import mongoose, { Schema  } from "mongoose";

const userschema = new Schema ({
    Name:{
        type:String,
        required:true,
    },
    email : {
        type:String,
        unique:true,
        required:true
    },
    password :{
        type:String,
        select:false
    },
    avatar :{
        type:String
    },
    credit :{
        default :100,
        min:0,
        type:Number
    },
    plan :{
        type:String,
        enum :["free","pro","ultra"],
        default:"free"
    }

},{timestamps:true})

const User = new mongoose.model("User",userschema)
export default User