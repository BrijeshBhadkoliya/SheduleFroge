const { createPool } = require('../config/postgrase.js');
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { OAuth2Client } = require("google-auth-library");
const { sendOtpEmail } = require('../services/nodemailer.sevice.js');


const oAuth2Clients = new OAuth2Client(process.env.GOOGLE_CLIENTID, process.env.GOOGLE_SECRETE, 'postmessage');


const LoginShedule = async (req, res) => {
  try {
    const { email_name, password } = req.body;

    if (!email_name) {
      return res.status(400).json({
        success: false,
        message: "Email/Username are required",
      });
    }

    const query = `
      SELECT id::text, email, auth_username, password, is_google_log, 'master' AS role
      FROM masters
      WHERE LOWER(email) = LOWER($1) OR LOWER(auth_username) = LOWER($1)

      UNION ALL

      SELECT id::text, email, auth_username, password, is_google_log, 'user' AS role
      FROM users
      WHERE LOWER(email) = LOWER($1) OR LOWER(auth_username) = LOWER($1)

      UNION ALL

      SELECT id::text, email, auth_username, password, false AS is_google_log, 'subuser' AS role
      FROM sub_users
      WHERE (LOWER(email) = LOWER($1) OR LOWER(auth_username) = LOWER($1))
        AND delete_status = false

      LIMIT 1;
    `;

    const AuthData = await createPool.query(query, [email_name]);

    if (!AuthData || AuthData.rows.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Sorry, User Name is Not Found!",
      });
    }

    const user = AuthData.rows[0];
    console.log("user", user);

    if (!user.is_google_log) {
      if (!password) {
        return res.status(400).json({
          success: false,
          message: "Password is required",
        });
      }

      const hashedPassword = await bcrypt.compare(password, user.password);
      console.log("hashedPassword", hashedPassword);

      if (!hashedPassword) {
        return res.status(400).json({
          success: false,
          message: "Invalid Password",
        });
      }
    }

    // Chat Socket ke liye ready ID (master ke liye 'master', subuser ke liye 'sub-<id>')
    const chatUserId =
      user.role === "master"
        ? "master"
        : user.role === "subuser"
        ? `sub-${user.id}`
        : `user-${user.id}`;

    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.TOKEN_PASSKEY,
      { expiresIn: "30d" }
    );

    return res.status(200).json({
      success: true,
      message: "Welcome in Shedule Froge",
      data: {
        ...user,
        chatUserId,
      },
      Token: token,
    });
  } catch (error) {
    console.log("Auth Controller Js LoginShedule", error);
    return res.status(500).json({
      success: false,
      message: "Login failed",
    });
  }
};

const GoogleAuth = async (req, res) => {
  try {
    const { code } = req.body;

    if (!code) {
      return res.status(400).json({
        success: false,
        message: "Code are required",
      });
    }

    const { tokens } = await oAuth2Clients.getToken(code);

    const ticket = await oAuth2Clients.verifyIdToken({
      idToken: tokens.id_token,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();
    const { email, given_name, family_name } = payload;

    const query = `
      SELECT id::text, email, auth_username, password, 'master' AS role
      FROM masters
      WHERE LOWER(email) = LOWER($1) OR LOWER(auth_username) = LOWER($1)

      UNION ALL

      SELECT id::text, email, auth_username, password, 'user' AS role
      FROM users
      WHERE LOWER(email) = LOWER($1) OR LOWER(auth_username) = LOWER($1)

      UNION ALL

      SELECT id::text, email, auth_username, password, 'subuser' AS role
      FROM sub_users
      WHERE (LOWER(email) = LOWER($1) OR LOWER(auth_username) = LOWER($1))
        AND delete_status = false

      LIMIT 1;
    `;

    const AuthData = await createPool.query(query, [email]);
    let user = AuthData.rows[0];

    if (!user) {
      const insertQuery = `
        INSERT INTO users (
          first_name,
          last_name,
          auth_username,
          email,
          mobile,
          password,
          suspend_status,
          online_status,
          delete_status,
          created_at,
          updated_at,
          is_google_log
        )
        VALUES ($1, $2, '', $3, NULL, '', false, true, false, NOW(), NOW(), true)
        RETURNING id::text, first_name, last_name, auth_username, email, mobile, 'user' AS role;
      `;

      const values = [given_name, family_name, email];
      const newUserResult = await createPool.query(insertQuery, values);
      user = newUserResult.rows[0];
    }

    const chatUserId =
      user.role === "master"
        ? "master"
        : user.role === "subuser"
        ? `sub-${user.id}`
        : `user-${user.id}`;

    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.TOKEN_PASSKEY,
      { expiresIn: "30d" }
    );

    return res.status(200).json({
      success: true,
      message: "Welcome in Shedule Froge",
      data: {
        ...user,
        chatUserId,
      },
      Token: token,
    });
  } catch (error) {
    console.log("Auth Controller Js ContinueWithGoogle", error);
    return res.status(500).json({
      success: false,
      message: "Google authentication failed",
    });
  }
};

const Ragister = async (req, res) => {
  try {
    const {
      first_name,
      last_name,
      auth_username,
      email,
      mobile,
      password,
    } = req.body;


    if (!first_name || !auth_username || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "First name, Username, Email, and Password are required",
      });
    }


    const checkQuery = `
      SELECT id::text, email, auth_username, 'master' AS role 
      FROM masters 
      WHERE (LOWER(email) = LOWER($1) OR LOWER(auth_username) = LOWER($2))
      UNION ALL
      SELECT id::text, email, auth_username, 'user' AS role 
      FROM users 
      WHERE (LOWER(email) = LOWER($1) OR LOWER(auth_username) = LOWER($2))
      LIMIT 1;
    `;

    const existingUser = await createPool.query(checkQuery, [email, auth_username]);

    if (existingUser.rows.length > 0) {
      return res.status(409).json({
        success: false,
        message: "Email or Username already exists!",
      });
    }


    const hashedPassword = await bcrypt.hash(password, 10);


    const insertQuery = `
      INSERT INTO users (
        first_name,
        last_name,
        auth_username,
        email,
        mobile,
        password,
        suspend_status,
        online_status,
        delete_status,
        created_at,
        updated_at,
        is_google_log
      )
      VALUES ($1, $2, $3, $4, $5, $6, false, true, false, NOW(), NOW(), false)
      RETURNING id::text, first_name, last_name, auth_username, email, mobile, 'user' AS role;
    `;

    const values = [
      first_name,
      last_name || null,
      auth_username,
      email,
      mobile || null,
      hashedPassword,
    ];

    const newUserResult = await createPool.query(insertQuery, values);
    const newUser = newUserResult.rows[0];


    const token = jwt.sign(
      { id: newUser.id, role: newUser.role },
      process.env.TOKEN_PASSKEY,
      { expiresIn: '30d' }
    );

    return res.status(201).json({
      success: true,
      message: "Registration successful! Welcome to ScheduleForge",
      data: newUser,
      Token: token,
    });

  } catch (error) {
    console.log("Auth Controller Js Ragister error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

const SendOtp = async (req, res) => {
  try {
    const {
      email
    } = req.body;


    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email are required",
      });
    }


  const qurey = `SELECT id::text, email, auth_username, password, 'master' AS role FROM masters WHERE (LOWER(email) = LOWER($1) OR LOWER(auth_username) = LOWER($1)) 
                   UNION ALL
                   SELECT id::text, email, auth_username, password, 'user' AS role FROM users WHERE (LOWER(email) = LOWER($1) OR LOWER(auth_username) = LOWER($1))  
                   LIMIT 1;`;

    const AuthData = await createPool.query(qurey, [email])

    if (!AuthData) {
      return res.status(400).json({
        success: false,
        message: "Sorry, User is Not Found!",
      });
    }


   const otp = Math.floor(100000 + Math.random() * 999999).toString();
   await sendOtpEmail(email, otp);

    return res.status(201).json({
      success: true,
      message: "OTP Send Successfully",
      otp: otp,
      UserData:AuthData.rows[0]
    });

  } catch (error) {
    console.log("Auth Controller Js Ragister error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};
const ResetPassword = async (req, res) => {
  try {
  const { id, email, newPassword } = req.body;


    if (!newPassword || !id || !email) {
      return res.status(400).json({
        success: false,
        message: "Email, newPassWord, id are required",
      });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
     const query = `UPDATE users SET password = $1 WHERE id::text = $2 RETURNING id::text, email`;

    const AuthData = await createPool.query(query, [hashedPassword ,id])

  

    
    return res.status(201).json({
      success: true,
      message: "User Password Sucessfuly Updated!",
      UserData:AuthData.rows[0]
    });

  } catch (error) {
    console.log("Auth Controller Js Ragister error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};
module.exports = { LoginShedule, Ragister, GoogleAuth, SendOtp, ResetPassword };