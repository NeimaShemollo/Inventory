import jwt from "jsonwebtoken"
export const generateToken =(user,secret__key,expiresIn,extraPayload={})=>{
    return jwt.sign(
        {id:user.id,role:user.role,...extraPayload},
        secret__key,
        {expiresIn} 
    )
    return token
}