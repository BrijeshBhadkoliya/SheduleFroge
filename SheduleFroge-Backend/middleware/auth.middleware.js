 const jwt = require("jsonwebtoken");

const verifyAndCheckAdmin = (req, res, next) => {
  const token = req.cookies?.token || req.headers.authorization?.split(" ")[1];

  if (!token) {
    return res.status(401).json({ message: "Token not found" });
  }
  console.log("token", token)
  try {
    const decoded = jwt.verify(token, process.env.TOKEN_PASSKEY);
    req.user = decoded;
    console.log("decoded",decoded)
    next();
  } catch (error) {
    console.log("error",error)
    return res.status(403).json({ message: "Invalid Token" });
  }
};

module.exports = verifyAndCheckAdmin;