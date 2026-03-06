import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import config from "../../config";
import { pool } from "../../config/db";
const signUpUserIntoDB = async (payload: any) => {
  const { name, email, password, phone, role } = payload;

  const lowerEmail = email.toLowerCase();

  const hashPassword = await bcrypt.hash(password, 12);
  const result = await pool.query(
    `INSERT INTO users(name , email, password , phone, role)  VALUES ($1, $2, $3, $4, $5) RETURNING id, name, email, phone, role`,
    [name, lowerEmail, hashPassword, phone, role],
  );

  return result;
};
const signInUserIntoDB = async (email: string, password: string) => {
  const lowerEmail = email.toLowerCase();

  const user = await pool.query(
    `
    SELECT * FROM users WHERE email = $1
    `,
    [lowerEmail],
  );

  if (user.rows.length === 0) {
    throw new Error("User not found!");
  }

  const matchPassword = await bcrypt.compare(password, user.rows[0].password);
  if (!matchPassword) {
    throw new Error("Invalid Credentials!");
  }

  const jwtPayload = {
    id: user.rows[0].id,
    name: user.rows[0].name,
    email: user.rows[0].email,
    role: user.rows[0].role,
  };

  const token = jwt.sign(jwtPayload, config.jwtSecret, { expiresIn: "7d" });

  delete user.rows[0].password;

  return { token, user: user.rows[0] };
};

export const authServices = {
  signUpUserIntoDB,
  signInUserIntoDB,
};
