const { createPool } = require('../../config/postgrase.js');
const crypto = require('crypto');

// const bcrypt = require('bcryptjs');

const GetUserSettings = async (req, res) => {
  try {
    const { id } = req.params;

    const query = `
      SELECT 
        id, first_name, last_name, auth_username, email, mobile,
        profile_image, project_key, suspend_status, subscription_id,
        online_status, delete_status, is_google_log, created_at, updated_at
      FROM users 
      WHERE id = $1 AND delete_status = false;
    `;
    const result = await createPool.query(query, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "User settings fetched successfully",
      data: result.rows[0],
    });
  } catch (error) {
    console.log("UserSettings Controller Js GetUserSettings:", error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};

const UpdateUserProfile = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      first_name,
      last_name,
      auth_username,
      email,
      mobile,
      online_status,
    } = req.body;

    const profile_image = req.file
      ? `/uploads/profile/${req.file.filename}`
      : req.body.profile_image;

    const query = `
      UPDATE users 
      SET 
        first_name = COALESCE($1, first_name),
        last_name = COALESCE($2, last_name),
        auth_username = COALESCE($3, auth_username),
        email = COALESCE($4, email),
        mobile = COALESCE($5, mobile),
        online_status = COALESCE($6, online_status),
        profile_image = COALESCE($7, profile_image),
        updated_at = NOW()
      WHERE id = $8 AND delete_status = false
      RETURNING 
        id, first_name, last_name, auth_username, email, mobile,
        profile_image, project_key, suspend_status, subscription_id,
        online_status, delete_status, is_google_log, created_at, updated_at;
    `;

    const values = [
      first_name || null,
      last_name || null,
      auth_username || null,
      email || null,
      mobile || null,
      online_status ?? null,
      profile_image || null,
      id,
    ];

    const result = await createPool.query(query, values);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "User not found for update",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      data: result.rows[0],
    });
  } catch (error) {
    console.log("UserSettings Controller Js UpdateUserProfile:", error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};

const UpdateUserPassword = async (req, res) => {
  try {
    const { id } = req.params;
    const { current_password, new_password } = req.body;

    if (!current_password || !new_password) {
      return res.status(400).json({
        success: false,
        message: "current_password and new_password are required",
      });
    }

    const checkQuery = `
      SELECT id, password FROM users 
      WHERE id = $1 AND delete_status = false;
    `;
    const userResult = await createPool.query(checkQuery, [id]);

    if (userResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Optional: If using bcrypt
    // const isMatch = await bcrypt.compare(current_password, userResult.rows[0].password);
    // if (!isMatch) {
    //   return res.status(400).json({
    //     success: false,
    //     message: "Current password is incorrect",
    //   });
    // }
    if (userResult.rows[0].password !== current_password) {
      return res.status(400).json({
        success: false,
        message: "Current password is incorrect",
      });
    }

    // Optional: Hash new password before saving
    // const hashedPassword = await bcrypt.hash(new_password, 10);

    const updateQuery = `
      UPDATE users 
      SET password = $1, updated_at = NOW()
      WHERE id = $2 AND delete_status = false
      RETURNING id, updated_at;
    `;
    const result = await createPool.query(updateQuery, [new_password, id]);

    return res.status(200).json({
      success: true,
      message: "Password updated successfully",
      data: result.rows[0],
    });
  } catch (error) {
    console.log("UserSettings Controller Js UpdateUserPassword:", error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};

const RegenerateProjectKey = async (req, res) => {
  try {
    const { id } = req.params;
    const newProjectKey = `pk_live_${crypto.randomBytes(12).toString('hex')}`;

    const query = `
      UPDATE users 
      SET project_key = $1, updated_at = NOW()
      WHERE id = $2 AND delete_status = false
      RETURNING id, project_key, updated_at;
    `;
    const result = await createPool.query(query, [newProjectKey, id]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "User not found for regenerating project key",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Project key regenerated successfully",
      data: result.rows[0],
    });
  } catch (error) {
    console.log("UserSettings Controller Js RegenerateProjectKey:", error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};

module.exports = {
  GetUserSettings,
  UpdateUserProfile,
  UpdateUserPassword,
  RegenerateProjectKey,
};