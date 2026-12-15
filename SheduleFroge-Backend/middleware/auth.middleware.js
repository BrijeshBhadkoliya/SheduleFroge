 const jwt = require("jsonwebtoken");

const verifyAndCheckAdmin = (req, res, next) => {
  const token = req.cookies?.token || req.headers.authorization?.split(" ")[1];

  if (!token) {
    return res.status(401).json({ message: "Token not found" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;

    if (req.user.role === "admin") {
      return next(); 
    }


    if (!req.user.isVerified) {
      return res.status(403).json({ message: "Normal user verified nahi hai" });
    }

    next();
  } catch (error) {
    return res.status(403).json({ message: "Invalid ya Expired Token" });
  }
};

module.exports = verifyAndCheckAdmin;