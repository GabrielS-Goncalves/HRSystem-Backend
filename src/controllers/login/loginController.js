import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { postgresConnector } from "../../configs/connections/postgresDatabase.js";

const jwtSecret = process.env.JWT_SECRET;
const nodeEnv = process.env.NODE_ENV;

export const usersFrontendLogin = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email.trim() || !password) {
      return res.status(400).json({ 
        message: "Email and Password is required!"
      });
    }
    const userLoginInfo = await postgresConnector.query("SELECT id, email, password, isactive FROM system_users WHERE email=$1", [email]);
    const userCredentials = userLoginInfo.rows[0];
    
    if (userLoginInfo.rowCount === 0) {
      console.error("User not found!");
      return res.status(404).json({
        message: "Invalid email or password!"
      });
    }
    
    if (userCredentials.isactive === false) {
      console.error("User was inactive! Access Denied!");
      return res.status(403).json({
        message: "Invalid email or password!"
      });
    }
    
    const isMatch = await bcrypt.compare(password, userCredentials.password);
    if (!isMatch) {
      console.error("Wrong password!")
      return res.status(401).json({
        message: "Invalid email or password!"
      });
    };
    
    if (!jwtSecret) {
      console.log("JWT_SECRET is not configured!");
    }

    const token = jwt.sign({id: userCredentials.id, email: userCredentials.email}, jwtSecret, {algorithm:"HS256", expiresIn: "1h"});
    console.log("Login successfully!");
    res.cookie("authToken", token, {
      httpOnly: true,
      secure: nodeEnv === "development",
      sameSite: "lax",
      path: "/",
      maxAge: 1000 * 60 * 60,
    });

    return res.status(200).json({
      message: "Login successfully!"
    });
    
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Invalid email or password!" });
  }
};
