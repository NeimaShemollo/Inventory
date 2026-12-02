import express from "express"
import { loginSchema} from "./auth.schema.js"
import { validator } from "../../Middleware/validator.js"
import {login, refresh,logout} from "./auth.controller.js"
export const router = express.Router()
router.post("/login",validator(loginSchema),login)
router.post("/refresh",refresh)
router.post("/logout",logout)

// import { verifyAccessToken } from "../../Middleware/authMiddleware.js"; // adjust path to your middleware

// router.get("/me", verifyAccessToken, (req, res) => {
//     res.status(200).json({
//         success: true,
//         message: "Bearer token is valid!",
//         user: req.user 
//     });
// });
