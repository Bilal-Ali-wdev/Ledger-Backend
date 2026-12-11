import mongoose from "mongoose"
import { Ledger } from "./ledger.schema.js"

const accountSchema = new mongoose.Schema({
    userId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:[true,"Account must be associate with user."]
    },
    type:{
        type:String,
        enum:["MEMBER","SYSTEM"],
        default:"MEMBER",
        immutable:true,
    },
    status:{
        type:String,
        enum:{
            values:["ACTIVE","FROZEN","CLOSED"],
            message:"Status can be either ACTIVE , FROZEN or CLOSED",
        },
        default:"ACTIVE"
    },
    currency:{
        type:String,
        required:[true,"Currency is required for creating an account"],
        default:"PKR"
    }
},{timestamps:true})

accountSchema.methods.getBalance =  async function(id){
   const balanceData = await Ledger.aggregate([
    {
        $match:{account: id}
    },
    {
        $group:{
            _id:null,
            totalDebit:{
                $sum:{
                    $cond:[
                        {$eq: ["$type", "DEBIT"]},
                        "$amount",
                        0
                    ]
                }
            },
            totalCredit:{
                $sum:{
                    $cond:[
                        {$eq: ["$type", "CREDIT"]},
                        "$amount",
                        0
                    ]
                }
            },
        }
    },
    {
        $project:{
            _id: 0,
            balance: {$subtract: ["$totalCredit","$totalDebit"]}
        }
    }
   ])
   //log the balance
   console.log("Balance Came from Aggregation : ",balanceData)
   if(balanceData.length===0){
    return 0
   }
   return balanceData[0].balance
}


export const Account = mongoose.model("Account",accountSchema)