import mongoose from "mongoose"

const accountSchema = new mongoose.Schema({
    userId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:[true,"Account must be associate with user."]
    },
    status:{
        enum:{
            values:["ACTIVE","FROZEN","CLOSED"],
            message:"Status can be either ACTIVE , FROZEN or CLOSED"
        }
    },
    currency:{
        type:String,
        required:[true,"Currency is required for creating an account"],
        default:"PKR"
    }
},{timestamps:true})

export const Account = mongoose.model("Account",accountSchema)