import {app} from "./app.js"
import { pool } from "./src/Config/db.js"
import crypto from "crypto"
import dotenv from "dotenv"
//for generation secrete key
 //let ACCESS_TOKEN_SECRET_KEY=crypto.randomBytes(32).toString('hex')
//console.log(ACCESS_TOKEN_SECRET_KEY)
 //let REFRESH_TOKEN_SECRET_KEY=crypto.randomBytes(32).toString('hex')
 //console.log(REFRESH_TOKEN_SECRET_KEY)

app.listen(process.env.PORT,()=>{
    console.log("app is running")
})