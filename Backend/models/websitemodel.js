import mongoose,{ Schema } from "mongoose"

const messageSchema = new Schema (
    {
        role :{
            type:String,
            enum : ["user","ai"],
            required:true
        },
        content:{
            type:String,
            required:true
        },
    },{timestamps:true}
)


const websiteSchema = new Schema ({
  user:{
    type: Schema.Types.ObjectId,
    ref: "User",
    required:true
  },
  title :{
    type : String,
    default:"Untitled",
    },
    latestCode :{
        required:true,
        type : String
    }   ,
    conversation:[messageSchema],
    
    deploy:{
        type:Boolean,
        default:false
    },
    deployURL:{
        type:String
    },
    slug:{
        type:String,
        unique:true,
        sparse:true
    }
},{timestamps:true})

const Website = mongoose.model("Website",websiteSchema)
export default Website