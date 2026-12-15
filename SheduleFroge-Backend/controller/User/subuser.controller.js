const { createPool } = require('../../config/postgrase.js');
 
// const bcrypt = require('bcryptjs');

const AddSubUser = async (req, res) => {
  try {
    const {
      first_name,
      last_name,
      auth_username,
      email,
      mobile,
      password,
      online_status,
      delete_status,
      owner_id,
      role_id,
      suspend_status,
    } = req.body;

    if (!first_name || !email || !password || !owner_id) {
      return res.status(400).json({
        success: false,
        message: "first_name, email, password, and owner_id are required",
      });
    }

    // Optional: Hash password before saving
    // const hashedPassword = await bcrypt.hash(password, 10);

    const query = `
      INSERT INTO sub_users (
        first_name,
        last_name,
        auth_username,
        email,
        mobile,
        password,
        online_status,
        delete_status,
        owner_id,
        role_id,
        suspend_status,
        created_at,
        updated_at
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, NOW(), NOW())
      RETURNING 
        id, first_name, last_name, auth_username, email, mobile, 
        online_status, delete_status, owner_id, role_id, suspend_status, 
        created_at, updated_at;
    `;

    const values = [
      first_name,
      last_name || null,
      auth_username || null,
      email,
      mobile || null,
      password, // Replace with hashedPassword if hashing is enabled
      online_status ?? false,
      delete_status ?? false,
      owner_id,
      role_id || null,
      suspend_status ?? false,
    ];

    const result = await createPool.query(query, values);

    return res.status(201).json({
      success: true,
      message: "Sub-user created successfully",
      data: result.rows[0],
    });
  } catch (error) {
    console.log("SubUser Controller Js AddSubUser:", error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};


const GetAllSubUsers = async (req, res) => {
  try {
    const { owner_id, role_id, suspend_status, online_status } = req.query;

    let query = `
      SELECT 
        id, first_name, last_name, auth_username, email, mobile, 
        online_status, delete_status, owner_id, role_id, suspend_status, 
        created_at, updated_at
      FROM sub_users
    `;
    let values = [];
    let conditions = [`delete_status = false`];

    if (owner_id) {
      values.push(owner_id);
      conditions.push(`owner_id = $${values.length}`);
    }

    if (role_id) {
      values.push(role_id);
      conditions.push(`role_id = $${values.length}`);
    }

    if (suspend_status !== undefined) {
      values.push(suspend_status === 'true');
      conditions.push(`suspend_status = $${values.length}`);
    }

    if (online_status !== undefined) {
      values.push(online_status === 'true');
      conditions.push(`online_status = $${values.length}`);
    }

    if (conditions.length > 0) {
      query += ` WHERE ` + conditions.join(' AND ');
    }

    query += ` ORDER BY created_at DESC;`;

    const result = await createPool.query(query, values);

    return res.status(200).json({
      success: true,
      message: "Sub-users fetched successfully",
      count: result.rows.length,
      data: result.rows,
    });
  } catch (error) {
    console.log("SubUser Controller Js GetAllSubUsers:", error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};


const GetSubUserById = async (req, res) => {
  try {
    const { id } = req.params;

    const query = `
      SELECT 
        id, first_name, last_name, auth_username, email, mobile, 
        online_status, delete_status, owner_id, role_id, suspend_status, 
        created_at, updated_at
      FROM sub_users 
      WHERE id = $1 AND delete_status = false;
    `;
    const result = await createPool.query(query, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Sub-user not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Sub-user fetched successfully",
      data: result.rows[0],
    });
  } catch (error) {
    console.log("SubUser Controller Js GetSubUserById:", error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};


const UpdateSubUser = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      first_name,
      last_name,
      auth_username,
      email,
      mobile,
      password,
      online_status,
      role_id,
      suspend_status,
    } = req.body;

    const query = `
      UPDATE sub_users 
      SET 
        first_name = COALESCE($1, first_name),
        last_name = COALESCE($2, last_name),
        auth_username = COALESCE($3, auth_username),
        email = COALESCE($4, email),
        mobile = COALESCE($5, mobile),
        password = COALESCE($6, password),
        online_status = COALESCE($7, online_status),
        role_id = COALESCE($8, role_id),
        suspend_status = COALESCE($9, suspend_status),
        updated_at = NOW()
      WHERE id = $10 AND delete_status = false
      RETURNING 
        id, first_name, last_name, auth_username, email, mobile, 
        online_status, delete_status, owner_id, role_id, suspend_status, 
        created_at, updated_at;
    `;

    const values = [
      first_name || null,
      last_name || null,
      auth_username || null,
      email || null,
      mobile || null,
      password || null,
      online_status ?? null,
      role_id || null,
      suspend_status ?? null,
      id,
    ];

    const result = await createPool.query(query, values);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Sub-user not found for update",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Sub-user updated successfully",
      data: result.rows[0],
    });
  } catch (error) {
    console.log("SubUser Controller Js UpdateSubUser:", error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};

const DeleteSubUser = async (req, res) => {
  try {
    const { id } = req.params;

    const query = `
      UPDATE sub_users 
      SET delete_status = true, updated_at = NOW() 
      WHERE id = $1 AND delete_status = false
      RETURNING id, first_name, last_name, email, delete_status, updated_at;
    `;
    const result = await createPool.query(query, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Sub-user not found for deletion",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Sub-user deleted successfully",
      data: result.rows[0],
    });
  } catch (error) {
    console.log("SubUser Controller Js DeleteSubUser:", error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};

module.exports = {
  AddSubUser,
  GetAllSubUsers,
  GetSubUserById,
  UpdateSubUser,
  DeleteSubUser,
};