import express from "express"
import { createUser } from "./user.controller.js"
import { userSchema} from "./user.schema.js"
import { validator } from "../../Middleware/validator.js"
export const router = express.Router()
router.post("/",validator(userSchema),createUser)