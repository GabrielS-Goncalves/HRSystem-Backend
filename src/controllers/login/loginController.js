import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { postgresConnector } from "../../configs/postgresDatabase.js";

const jwtSecret = process.env.JWT_SECRET;
const nodeEnv = process.env.NODE_ENV;

export const usersFrontendLogin = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: "Email and Password is required!" });
    } else {
      const userLoginInfo = await postgresConnector.query("SELECT id, email, password, isactive FROM system_users WHERE email=$1", [email]);
      const userCredentials = userLoginInfo.rows[0];

      if (userLoginInfo.rowCount === 0) {
        console.error("User not found!")
        return  res.status(404);
      } else {
        if (userCredentials.isactive === false) {
          console.error("User was inactive! Access Denied!")
          return  res.status(401);
        } else {
          const isMatch = await bcrypt.compare(password, userCredentials.password);
      
          if (!isMatch) {
            console.error("Wrong password!")
            return res.status(401);
          };
          const token = jwt.sign({id: userCredentials.id, email: userCredentials.email}, jwtSecret, {expiresIn: "1h"},);
          console.log("Login successfully!");
          return res.status(200).cookie("authToken", token, {
            httpOnly: true,
            secure: nodeEnv === "production",
            sameSite: "lax",
            path: "/",
            maxAge: 1000 * 60 * 60,
          });
        };
      };
    };
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Invalid email or password!" });
  }
};
