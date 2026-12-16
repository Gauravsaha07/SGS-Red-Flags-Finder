import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { AppError } from "../utils/AppError.js";

export async function protect(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw new AppError("Analyze karne ke liye pehle login karein.", 401);
  }

  const token = authHeader.split(" ")[1];
  if (!token) {
    throw new AppError("Analyze karne ke liye pehle login karein.", 401);
  }

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    throw new AppError(
      "Aapka session expire ho gaya hai. Please dobara login karein.",
      401
    );
  }

  const user = await User.findById(decoded.userId).select("-passwordHash");
  if (!user) {
    throw new AppError("User account nahi mila. Please dobara login karein.", 401);
  }

  req.user = user;
  next();
}
