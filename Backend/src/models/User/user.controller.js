import { asyncHandler } from "../../utils/errorAsync.js";
import argon2 from "argon2";
import { pool } from "../../Config/db.js";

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
