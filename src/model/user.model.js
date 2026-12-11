import mongoose from "mongoose"
import bcrypt from "bcryptjs"

const userSchema = new mongoose.Schema({
    email:{
        type:String,
        required:[true,"Email is required"],
        trim:true,
        match:[ /^[^\s@]+@[^\s@]+\.[^\s@]+$/,"Invalid Email Address"],
        lowercase:true,
        unique:[true,"Email already exist"]
    },
    name:{
        type:String,
        required:[true,"Name is required."]
    },
    password:{
        type:String,
        required:[true,"Password is required."],
        minLength:[6,"Min Length should be 6 character"],
        select:false
    },
    isVerified:{
        type:Boolean,
        default:false
    },
    systemUser:{
        type:Boolean,
        default:false,
        immutable:true,
        select:false
    },
},{
    timestamps:true,
    toJSON:{
        transform:(_doc, ret)=>{
            delete ret.password
            delete ret.__v
            return ret
        }
    }
})

//before save user data run this fn

userSchema.pre("save",async function(){
   if(!this.isModified("password")) return
   //if password modified then hash that pass
   this.password = await bcrypt.hash(this.password,10)
})

//create custom method for custom password

userSchema.methods.comparePassword  = async function (password){
   const comparePass = await bcrypt.compare(password,this.password)
   return comparePass
}

export const User = mongoose.model("User",userSchema)