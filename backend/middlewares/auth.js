import jwt from "jsonwebtoken";
import asyncHandler from "express-async-handler";
import { User } from "../models/userSchema.js";


export const isPatientAuthenticated = asyncHandler(async (req, res, next) => {
let token;
const auth = req.headers.authorization;
if (auth && auth.startsWith("Bearer ")) token = auth.split(" ")[1];


// Also support cookie if provided by frontend
if (!token && req.cookies && req.cookies.patientToken) token = req.cookies.patientToken;


if (!token) return res.status(401).json({ message: "Not authorized" });


try {
const decoded = jwt.verify(token, process.env.JWT_SECRET);
const user = await User.findById(decoded.id).select("-password");
if (!user) return res.status(401).json({ message: "User not found" });
req.user = user;
next();
} catch (err) {
return res.status(401).json({ message: "Token invalid" });
}
});