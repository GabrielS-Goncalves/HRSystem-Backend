import jwt from "jsonwebtoken";
import "dotenv/config";

const jwtSecret = process.env.JWT_SECRET;

export const usersAuth = (req, res, next) => {
  try {
    const token = req.cookie?.authToken;
    if (!token) {
      res.status(401).json({ 
        message: "Authentication required!"
      });
    };

    const decoded = jwt.verify(token, jwtSecret, {algorithms:["HS256"]});
    if (decoded === false) {
      res.status(401).json({ 
        message: "Invalid token!"
      });
    };

    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({ 
      message: "Invalid token!"
    }, error);
  };
};
