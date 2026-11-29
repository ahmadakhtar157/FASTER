import User from "../models/user.model.js";
import bcryptjs from "bcryptjs";
import { generateTokenAndSetCookie } from "../utils/generateTokenAndSetCookie.js";

export const signup = async (req, res) => {
    const { name, email, password } = req.body;
    try {
        if(!name || !email || !password) {
            throw new Error("All required fields are required");
        }
        const userAlreadyExists = await User.findOne({ email });
        console.log(userAlreadyExists);
        if (userAlreadyExists) {
            return res.status(400).json({ success: false, message: "User already exists" });
        }
        
        const hashedPassword = await bcryptjs.hash(password, 10);
        const verificationToken = Math.floor(100000 + Math.random() * 900000).toString();

        const user = new User({
            name,
            email,
            password: hashedPassword,
            verificationToken,
            verificationTokenExpiry: Date.now() + 24 * 60 * 60 * 1000 // 24 hour
        });
        await user.save();

        // jwt
        const token = generateTokenAndSetCookie(res, user._id);

        return res.status(201).json({ 
            success: true, 
            message: "User created successfully",
            user: {
                ...user._doc,
                password: undefined,
            },
        });
    } 
    catch (error) {
        return res.status(400).json({ success: false, message: error.message });
    }
}

export const login = async (req, res) => {
    res.send("login route");
}

export const logout = async (req, res) => {
    res.send("logout route");
}