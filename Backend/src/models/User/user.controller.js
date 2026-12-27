import { asyncHandler } from "../../utils/errorAsync.js";
import argon2 from "argon2";
import { pool } from "../../Config/db.js";
import { success } from "zod";

const findUserByEmailOrPhone = async (email, phone) => {
  const normalizedEmail = email.trim().toLowerCase();
  const user = await pool.query(
    `SELECT full_name, email, password, role, phone 
     FROM users 
     WHERE email = $1 OR phone = $2`,
    [normalizedEmail, phone]
  );
  return user;
};

export const createUser = asyncHandler(async (req, res, next) => {
  const { full_name, email, phone, role, password } = req.body;
  const normalizedEmail = email.trim().toLowerCase();

  const dbUser = await findUserByEmailOrPhone(normalizedEmail, phone);
  if (dbUser.rows[0]) {
    return res
      .status(400)
      .json({ success: false, message: "User already exists" });
  }

  const hashedPassword = await argon2.hash(password);

  const newUser = await pool.query(
    `INSERT INTO users (full_name, phone, email, password, role)
     VALUES ($1, $2, $3, $4, $5) 
     RETURNING id, full_name, phone, email, role`,
    [full_name, phone, normalizedEmail, hashedPassword, role || "customer"]
  );

  return res.status(201).json({
    message: "user created",
    success: true,
    user: newUser.rows[0],
  });
});

export const getUsers=asyncHandler(async(req,res,next)=>{
  const page=parseInt(req.query.page,10)
  console.log(page) || 1
  const limit=parseInt(req.query.limit,10) || 10
  const offset=(page-1)*limit
  console.log(offset)
    const { rows } =await pool.query(`SELECT id,full
      -name,phone,email,role,created_at from users order by id limit $1 offset $2`[limit,offset])
      return res.status(200).json({success:true,users:rows})
})
export const getUser=asyncHandler(async(req,res,next)=>{
  const { id} =req.params
  if(!Number.isInteger(Number(id)) || Number(id)<=0){
    return res.status(400).json({success:false,message:"Invalid id"})
  }
  const { rows }=await pool.query(`SELECT id,full_name,phone,
    email,role from users WHERE id=$1`,[Number(id)])
})
export const userUpdate =asyncHandler(async(req,res,next) =>{
  const { id } =req.params
  const {full_name, phone,email,role }=req.body
  if(!Number.isInteger(Number(id)) || Number(id)<=0){
    return res.status(400).json({success:false,message:"Invalid id"})
  }
  const query = `UPDATE users
   SET 
   full_name = COALESCE($1,full_name),
   phone = COALESCE($2,phone),
   email = COALESCE($3,email),
   role = COALESCE($4,role)
   WHERE id = $5
   RETURNING id,full_name,phone,email,role,created_at;`
   const values = [ 
    full_name ?? null,
    phone ?? null,
    email ?? null,
    role ?? null,
    Number(id),
  
  ]
   const { rows } = await pool.query(query,values);
   if(rows.length === 0){
    return res.status(404).json({
      success:false,
      message:"User not found"
    })
   }
   return res.status(200).json({
    success:true,
    message:"User updated successfully",
    data:rows[0],
   })
})
export const deleteUser=asyncHandler(async(req,res,next)=>{
  const { id }=req.params
  if(!Number.isInteger(Number(id)) || Number(id)<=0){
    return res.status(400).json({
      success:false,
      message:"Invalid id"
    })
  }
  const {rows}=await pool.query(`DELETE FROM users WHERE ID=$1 
    RETURNING id,full_name,email`,[Number(id)])

    if(rows.length === 0){
      return res.status(404).json({ success:false,message:"User not found"})
    }
    return res.status(200).json({
      success:true,
      message:"User deleted successfully",
      data:rows[0],
    })
})