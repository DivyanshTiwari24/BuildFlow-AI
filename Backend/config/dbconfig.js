import mongoose from "mongoose"

const connectDB = async ()=>{
    try {
        await mongoose.connect(process.env.DB_URL)
        console.log("Db connected...");
        
    } catch (error) {
        console.error("Failed to connect to MongoDB:", error)
        throw error
    }
}

export default connectDB 