import jwt from "jsonwebtoken"
import { User } from "../model/user.model.js"
export const authGuard = async(req,res,next)=>{
    try {
        //first take cookie
        const getToken = req.cookies.accessToken || req.headers.authorization?.split(" ")[1]
        if(!getToken){
            return res.status(401).json({message:"Unauthorized access .Token Missing"})
        }
        //if we have token just verify that
        const verifyToken = jwt.verify(getToken,process.env.JWT_ACCESS_SECRET)
        // verify user and pass detail next of that user 
        const user = await User.findById(verifyToken.userId).select("systemUser")
        if(!user){
            return res.status(401).json({message:"Unauthorized access . Need Signin Verification!"})
        }
        req.user = user 
        return next()
    } catch (error) {
          return res.status(401).json({message:"Unauthorized access .Token is invalid"})
    }
}
export const systemUserGuard = async(req,res,next)=>{
    try {
        const user = req.user
        if(!user.systemUser){
            return res.status(401).json({message:"Unauthorized Access."})
        }
        next()
    } catch (error) {
        return res.status(401).json({message:"Unauthorized access ."})
    }
}