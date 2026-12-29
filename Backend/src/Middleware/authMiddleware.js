import jwt from "jsonwebtoken"
import { success,z } from "zod"
export const verifyAccessToken = (req,res,next)=>{
 const header = req.headers.authorization
 if(!header || header.startsWith("Bearer"))
    return res.status(401).json({ success:false,
   message:"bearer token not found"})
 const token = header.slice(7)
 try {
    const decoded = jwt.verify(token,process.env.ACCESS_TOKEN_SECRET_KEY)
    req.user={id:decoded.id,role:decoded.role}
    next()
 } catch (error) {
    return res.status(401).json({success:false,message:"invalid token"})
 }
}
export const authorizeRoles = (...allowedRoles) => {
   return(req,res,next) =>{
      if(!req.user || !allowedRoles.includes(req.user.role)){
         return next({
            message:"You do not have permission to perform this action",
            statusCode:403
         })
      }
      next();
   }
   add somting
}