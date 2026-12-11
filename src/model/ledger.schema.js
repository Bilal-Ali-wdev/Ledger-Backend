import mongoose from "mongoose"

const ledgerSchema = new mongoose.Schema({
   accountId:{
     type:mongoose.Schema.Types.ObjectId,
     ref:"Account",
     required:[true,"Account id is required."],
     immutable:true,
     index:true
   },
   transactionId:{
     type:mongoose.Schema.Types.ObjectId,
     ref:"Transaction",
     required:[true,"Transaction id is required."],
     immutable:true,
     index:true
   },
   type:{
    type:String,
    enum:["CREDIT","DEBIT"],
    required:[true,"Selet any 1 type from CREDIT and DEBIT"],
    immutable:true
   },
   amount:{
     type:Number,
     required:[true,"Enter ammount."],
     min:[0,"Ammount must be greater than 0."],
     immutable:true
   }
},{timestamps:true})

function preventLedgerModification(){
    throw new Error("Ledger can't be modify. Plese check in app policies.")
}
ledgerSchema.pre("findOneAndUpdate",preventLedgerModification)
ledgerSchema.pre("findOneAndDelete",preventLedgerModification)
ledgerSchema.pre("findOneAndReplace",preventLedgerModification)
ledgerSchema.pre("deleteMany",preventLedgerModification)
ledgerSchema.pre("deleteOne",preventLedgerModification)
ledgerSchema.pre("updateMany",preventLedgerModification)
ledgerSchema.pre("updateOne",preventLedgerModification)
ledgerSchema.pre("replaceOne",preventLedgerModification)
ledgerSchema.pre("remove",preventLedgerModification)
// create() uses save() internally, so allow new entries and block only edits to existing ones
ledgerSchema.pre("save",function(){
    if(!this.isNew){
        preventLedgerModification()
    }
})

export const Ledger = mongoose.model("Ledger",ledgerSchema)