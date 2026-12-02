import express from "express"
import { UAParser } from "ua-parser-js"
import dotenv from "dotenv"
import cookieParser from "cookie-parser"
import { router as userRouter } from "./src/models/User/user.route.js"
import { errorMiddleware } from "./src/Middleware/errorMiddleware.js"
import { router as authRouter } from "./src/models/auth/auth.route.js"
export const app = express()
dotenv.config()
// app.use(middleware)
app.use(express.json())
app.use(cookieParser())
app.use("/api/v1/users/",userRouter)
app.use("/api/v1/auth",authRouter)
app.use(errorMiddleware)
app.use((req,res)=>{
    return res.status(404).send('<h2>!Page not found</h2>')
})