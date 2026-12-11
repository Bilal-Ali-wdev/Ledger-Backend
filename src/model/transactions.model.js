import mongoose from "mongoose"

const transactionSchema = new mongoose.Schema({
    fromAccount:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Account",
        required:[true,"From Account Required."],
        index:true
    },
    toAccount:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Account",
        required:[true,"To Account Required."],
        index:true
    },
    status:{
        type:String,
        enum:["PENDING","COMPLETED","FAILED","REVERSED"],
        default:"PENDING"
    },
    amount:{
        type:Number,
        min:0
    },
    idempotencyKey:{
        type:String,
        required:[true,"Idempotent Key is required."],
        index:true,
        unique:true
    }
},{timestamps:true})

export const Transaction = mongoose.model("Transaction",transactionSchema)