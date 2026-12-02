import {email, string, z} from "zod"
export const loginSchema=z.object({
    email:z.string().trim().toLowerCase().email("Invalid email address"),
    password:z.string().min(4,"Password is required")
});