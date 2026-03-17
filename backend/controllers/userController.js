// backend/controllers/userController.js
import userModel from "../models/userModel.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import validator from "validator";

/**
 * Create JWT token
 * - include expiration (optional) so tokens aren't eternal
 */
const createToken = (id) => {
  const secret = process.env.JWT_SECRET || "changeme";
  // token expires in 7 days (adjust if you want)
  return jwt.sign({ id }, secret, { expiresIn: "7d" });
};

// --------- LOGIN USER ----------
// --------- LOGIN USER ----------
const loginUser = async (req, res) => {
  const { email, password } = req.body;

  console.log("📩 Login Request:", email);

  try {
    const user = await userModel.findOne({ email });
    console.log("🔍 Found User:", user);

    if (!user) {
      return res.json({ success: false, message: "User Doesn't exist" });
    }

    // 👉 TEMPORARY DEV FIX: plain text password check
    if (password !== user.password) {
      console.log("❌ Password mismatch:", password, "!=", user.password);
      return res.json({ success: false, message: "Invalid Credentials" });
    }

    console.log("✅ LOGIN SUCCESS", user.role);
    const token = createToken(user._id);
    return res.json({ success: true, token, role: user.role });

  } catch (error) {
    console.error("💥 loginUser Error:", error);
    return res.json({ success: false, message: "Error" });
  }
};

// --------- REGISTER USER ----------
const registerUser = async (req, res) => {
  const { name, email, password } = req.body;

  console.log("📥 Register Request:", email);
  try {
    // checking user already exists
    const exists = await userModel.findOne({ email });
    if (exists) {
      return res.json({ success: false, message: "User already exists" });
    }

    // validate email & password
    if (!validator.isEmail(email)) {
      return res.json({ success: false, message: "Please enter valid email" });
    }
    if (!password || password.length < 8) {
      return res.json({
        success: false,
        message: "Please enter strong password (min 8 chars)",
      });
    }

    // hashing user password
    const saltRounds = Number(process.env.SALT) || 10;
    const salt = await bcrypt.genSalt(saltRounds);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = new userModel({
      name: name,
      email: email,
      password: hashedPassword,
      // role: default handled by schema (default: "user")
    });

    const user = await newUser.save();
    console.log("✅ Registered user:", { email: user.email, role: user.role });

    const role = user.role || "user";
    const token = createToken(user._id);
    return res.json({ success: true, token, role });
  } catch (error) {
    console.error("💥 registerUser Error:", error);
    return res.json({ success: false, message: "Error" });
  }
};

export { loginUser, registerUser };
