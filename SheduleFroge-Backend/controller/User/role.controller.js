const { createPool } = require('../../config/postgrase.js');

const AddRole = async (req, res) => {
  try {
    const {
      role_name,
      role_access,
      active_status,
      creator_id,
    } = req.body;

  console.log("role_access",role_access);

    if (!role_name || !creator_id) {
      return res.status(400).json({
        success: false,
        message: "role_name and creator_id are required",
      });
    }

    const query = `
      INSERT INTO roles (
        role_name,
        role_access,
        active_status,
        creator_id,
        created_at,
        updated_at
      )
      VALUES ($1, $2, $3, $4, NOW(), NOW())
      RETURNING *;
    `;

    const values = [
      role_name,
      role_access || null,
      active_status !== undefined ? active_status : true,
      creator_id,
    ];

    const result = await createPool.query(query, values);

    return res.status(201).json({
      success: true,
      message: "Role created successfully",
      data: result.rows[0],
    });
  } catch (error) {
    console.log("Role Controller Js AddRole:", error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};


const GetAllRole = async (req, res) => {
  try {
    const { owner_id, active_status, creator_id } = req.query;

    let query = `SELECT * FROM roles`;
    let values = [];
    let conditions = [];

    if (owner_id) {
      values.push(owner_id);
      conditions.push(`owner_id = $${values.length}`);
    }

    if (active_status !== undefined) {
      values.push(active_status === 'true' || active_status === true);
      conditions.push(`active_status = $${values.length}`);
    }

    if (creator_id) {
      values.push(creator_id);
      conditions.push(`creator_id = $${values.length}`);
    }

    if (conditions.length > 0) {
      query += ` WHERE ` + conditions.join(' AND ');
    }

    query += ` ORDER BY created_at DESC;`;

    const result = await createPool.query(query, values);

    return res.status(200).json({
      success: true,
      message: "Roles fetched successfully",
      count: result.rows.length,
      data: result.rows,
    });
  } catch (error) {
    console.log("Role Controller Js GetAllRole:", error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};


const GetRoleById = async (req, res) => {
  try {
    const { id } = req.params;

    const query = `SELECT * FROM roles WHERE id = $1;`;
    const result = await createPool.query(query, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Role not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Role fetched successfully",
      data: result.rows[0],
    });
  } catch (error) {
    console.log("Role Controller Js GetRoleById:", error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};

const UpdateRole = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      role_name,
      role_access,
      creator_id,
      active_status,
    } = req.body;

    const query = `
      UPDATE roles
      SET
        role_name = COALESCE($1, role_name),
        role_access = COALESCE($2, role_access),
        creator_id = COALESCE($3, creator_id),
        active_status = COALESCE($4, active_status),
        updated_at = NOW()
      WHERE id = $5
      RETURNING *;
    `;

    const values = [
      role_name !== undefined ? role_name : null,
      role_access !== undefined ? role_access : null,
      creator_id !== undefined ? creator_id : null,
      active_status !== undefined ? active_status : null,
      id,
    ];

    const result = await createPool.query(query, values);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Role not found for update",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Role updated successfully",
      data: result.rows[0],
    });
  } catch (error) {
    console.log("Role Controller Js UpdateRole:", error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};


const DeleteRole = async (req, res) => {
  try {
    const { id } = req.params;

    const query = `DELETE FROM roles WHERE id = $1 RETURNING *;`;
    const result = await createPool.query(query, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Role not found for deletion",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Role deleted successfully",
      data: result.rows[0],
    });
  } catch (error) {
    console.log("Role Controller Js DeleteRole:", error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};

module.exports = {
  AddRole,
  GetAllRole,
  GetRoleById,
  UpdateRole,
  DeleteRole,
};