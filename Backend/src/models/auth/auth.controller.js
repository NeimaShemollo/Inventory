import { asyncHandler } from "../../utils/errorAsync.js";
import { pool } from "../../Config/db.js";
import argon2 from "argon2";
import jwt from "jsonwebtoken";
import { UAParser } from "ua-parser-js";
import crypto from "crypto"
import { generateToken } from "../../utils/createToken.js";
import { success } from "zod";
import { Session } from "inspector";

// const hashToken=(token)=>
export const login = asyncHandler(async (req, res, next) => {
    const { email, password } = req.body;
    const normalizedEmail = email.trim().toLowerCase();
    const uaString = req.headers["user-agent"] || "";
    const parser = new UAParser(uaString);

    
    const userResult = await pool.query(
        `SELECT id, email, password, role,is_active FROM users WHERE email=$1 LIMIT 1`,
        [normalizedEmail]
    );
    const user = userResult.rows[0] ?? null;
      
    
    const dummyPassword = "$argon2id$v=19$m=65536,p=4,t=3$gLIcnsIoO+6+LbmnqGSbDA$+x9rOumDfKbrMrVXhlddymnhuaJJ8K5l5PtW8zpe2nU";
    if (!user) {
        await argon2.verify(dummyPassword, password);
        return next({ message: "email or password incorrect", statusCode: 401 });
    }

    const match = await argon2.verify(user.password, password);
    if (!match) {
        return next({ message: "email or password incorrect", statusCode: 401 });
    }
    if(!user.is_active){
        return next({
            message:"your account has been deactivated.Contact admin.",
            statusCode:403
        })
    }
    await pool.query("UPDATE users SET last_login_at=NOW() WHERE ID =$1",
        [user.id]
    )


    const accessToken = generateToken(user,
        process.env.ACCESS_TOKEN_SECRET_KEY,"2m");
    const refreshToken = generateToken(user,
        process.env.REFRESH_TOKEN_SECRET_KEY,"7d",
    { jti: crypto.randomUUID()});

    
    const browser = parser.getBrowser().name || "Unknown";
    const os = parser.getOS().name || "Unknown";
    const device=parser.getDevice().model || parser.getDevice().type || "Desktop";
    const hashed_token=crypto.createHash("sha256").update(refreshToken).digest("hex")
    const expiresAt=new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    await pool.query(
        `INSERT INTO refresh_tokens (user_id,token_hash,device_name,browser_name, os,expired_at)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [user.id,hashed_token,device, browser, os,expiresAt]
    );

    
    res.cookie("_secure_pass", refreshToken, {
        maxAge: 7 * 24 * 60 * 60 * 1000,
        path: "/",
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: process.env.NODE_ENV === "production" ? "none" : "lax"
    });

    return res.status(200).json({ success: true, token: accessToken });
});

export const refresh = asyncHandler(async (req, res, next) => {
    const refreshToken = req.cookies?._secure_pass;
    if (!refreshToken) {
        return next({ message: "Refresh token missing", statusCode: 401 });
    }

    const incomingTokenHash=crypto.createHash("sha256").update(refreshToken).digest("hex");
    let decoded
    try {
        decoded = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET_KEY);
    } catch (error) {
        return next({ message: "Invalid or expired refresh token", statusCode: 403 });
    }

    
    const sessionRes =await pool.query(
    `SELECT rt.*,u.is_active AS user_active 
    FROM refresh_tokens rt
    JOIN users u ON rt.user_id=u.id
    WHERE rt.token_hash=$1
      AND rt.user_id=$2
      AND u.is_active=true
      AND rt.expired_at > NOW()`,
      [incomingTokenHash,decoded.id]
   )
  const session = sessionRes.rows[0];
    if (session) {
        return next({ message: "Session revoked or expired", statusCode: 403 });
    }
    

    if(!session.is_active){
        await pool.query(`
            UPDATE refresh_tokens SET is_active =false WHERE user_id = $1`,
            [decoded.id]);
        res.clearCookie("_secure_pass",{ path:"/"});
        return next({message:"Security alert:Refresh token reuse detected.Please log in again.",statusCode:403});
    }
  await pool.query(`
    UPDATE refresh_tokens SET is_active = false WHERE id = $1`,
    [sessionRes.id])


    const newAccessToken = generateToken(
        { id: decoded.id, role: decoded.role },
        process.env.ACCESS_TOKEN_SECRET_KEY,
        "2m" 
    );
    const newRefreshToken =generateToken(
        {id:decoded.id,role:decoded.role},
        process.env.REFRESH_TOKEN_SECRET_KEY,
        "7d",
        { jti: crypto.randomUUID()}
    )
    const newHashedToken =crypto.createHash("sha256").update(newRefreshToken).digest("hex");
    const newExpiresAt =new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
   await pool.query(
    `INSERT INTO refresh_tokens(user_id,
    token_hash,device_name,browser_name,os,expired_at)
    VALUES($1,$2,$3,$4,$5,$6)`,
    [decoded.id,newHashedToken,sessionRes.device_name,session.browser_name,os,expiresAt]
   )
   res.cookie("_secure_pass",newRefreshToken,{
    maxAge :7 * 24 * 60 * 60 * 1000,
    path:"/",
    httpOnly:true,
    secure:process.env.NODE_ENV === "production",
    sameSite:process.env.NODE_ENV === "production" ? "none" : "lax"
   })
    return res.status(200).json({ success: true, token: newAccessToken });
});
export const logout=asyncHandler(async(req,res,next)=>{
  const refreshToken=req.cookies?._secure_pass
  if(refreshToken){
    const incomingTokenHash = crypto
         .createHash("sha256")
         .update(refreshToken)
         .digest("hex");
    await pool.query(
        `UPDATE refresh_tokens
        SET is_active =false
        WHERE token_hash =$1`,
        [incomingTokenHash]
    )     
  }
  res.clearCookie("_secure_pass",{
    path:"/",
    httpOnly:true,
    secure:process.env.NODE_ENV==="production",
    sameSite:process.env.NODE_ENV==="production" ? "none" : "lax"
  })
  return res.status(200).json({
      success:true,
      message:"Logged out successfully"
  })
})