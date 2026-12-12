const { createPool  } = require('../config/postgrase');

export const LoginShedule = async (req, res) => {
  try {
    const { email_or_name, password } = req.body;

    if (!loginInput || !password) {
      return res.status(400).json({
        success: false,
        message: "Email/Username aur password dono zaroori hain.",
      });
    }

    const qurey = `SELECT *, 'master' AS role FROM masters WHERE (LOWER(email) = LOWER($1) OR LOWER(auth_username) = LOWER($1)) 
                   UNION ALL
                   SELECT *, 'user' AS role FROM users WHERE (LOWER(email) = LOWER($1) OR LOWER(auth_username) = LOWER($1))  
                   LIMIT 1;`;

    await createPool.query(qurey,[email_or_name, password])
  } catch (error) {
    console.log("Auth Controller Js LoginShedule", error);
  }
}

module.exports = { LoginShedule }