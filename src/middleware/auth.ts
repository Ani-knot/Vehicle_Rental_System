import { NextFunction, Request, Response } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";
import config from "../config";
import { pool } from "../config/db";
const auth = (...roles: ("admin" | "customer")[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    const authHeader = req.headers["authorization"];
    const token = authHeader?.split(" ")[1];
    // console.log(token);
    if (!token) {
      return res.status(401).json({
        success: false,
        message: "You are not allowed!!",
        errors: "You are not allowed!!",
      });
    }
    const decoded = jwt.verify(token, config.jwtSecret as string) as JwtPayload;
    // console.log(decoded);
    const user = await pool.query(
      `
      SELECT * FROM users WHERE email = $1
      `,
      [decoded.email],
    );
    if (user.rows.length === 0) {
      throw new Error("User Not Found");
    }

    req.user = decoded;

    if (roles.length && !roles.includes(decoded.role)) {
      throw new Error("You are unauthorized");
    }
    next();
  };
};

export default auth;
