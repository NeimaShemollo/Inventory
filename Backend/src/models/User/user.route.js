import express from "express"
import { createUser,getUsers,getUser,userUpdate, deleteUser } from "./user.controller.js"
import { userSchema} from "./user.schema.js"
import { validator } from "../../Middleware/validator.js"
import { verifyAccessToken,authorizeRoles } from "../../Middleware/authMiddleware.js"
export const router = express.Router()
router.post("/",validator(userSchema),createUser)
router.get("/",verifyAccessToken,authorizeRoles("admin"),getUsers)
router.patch("/",verifyAccessToken,authorizeRoles("admin",),userUpdate)
router.get("/:id",verifyAccessToken,authorizeRoles("admin"),getUser)
router.delete("/",verifyAccessToken,authorizeRoles("admin"),deleteUser)