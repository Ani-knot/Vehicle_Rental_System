import { Request, Response } from "express";
import { authServices } from "./auth.service";

const signUpUser = async (req: Request, res: Response) => {
  try {
    const result = await authServices.signUpUserIntoDB(req.body);
    res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: result.rows[0],
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message,
      errors: error.message,
    });
  }
};
const signInUser = async (req: Request, res: Response) => {
  try {
    const result = await authServices.signInUserIntoDB(
      req.body.email,
      req.body.password,
    );
    res.status(200).json({
      success: true,
      message: "Login successful",
      data: result,
    });
  } catch (error: any) {
    const message = error.message || "Something went wrong";
    const status =
      message === "User not found!" || message === "Invalid Credentials!"
        ? 401
        : 500;

    res.status(status).json({
      success: false,
      message: message,
      errors: message,
    });
  }
};
export const authControllers = {
  signUpUser,
  signInUser,
};
