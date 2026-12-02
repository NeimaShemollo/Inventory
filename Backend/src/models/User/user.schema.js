import { string, z} from "zod"


const userRole = ['super-admin','admin','manger','seller','customer']
const roleSchema =z.enum(userRole)
export const userSchema = z.object({
    full_name:string().trim().toUpperCase().min(3).max(100),
    email:z.string().trim().toLowerCase().email("Invalid email"),
    phone:z.string().regex(/^(?:\+251|251|0)?(9|7)\d{8}$/,"Invalid phone number format"),
    role:roleSchema.default("customer"),
    password:string().min(8).max(128)
       .regex(/[A-Z]/,"Password must contain capital letter")
       .regex(/[a-z]/,"Password must contain small letter")
       .regex(/[0-9]/,"Password must contain at least one number")
       .regex(/^[A-Za-z0-9]/,"Password must contain special character")
})
// const userCreate ={
//     fullName:"A b c",email:"ahmed@gmail.com",
//     phone:'0933445566',role:"customer",password:"AHMEDYIMER"
// }
// let result =userSchema.safeParse(userCreate)
// console.log(result.error)