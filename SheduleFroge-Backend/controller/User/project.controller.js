const { createPool } = require('../../config/postgrase.js');

const AddProject = async (req, res) => {
  try {
    const {
      project_name,
      project_description,
      user_id,
      deadline,
      complete_status,
      creator_id,
    } = req.body;

    if (!project_name || !creator_id) {
      return res.status(400).json({
        success: false,
        message: "project_name and creator_id are required",
      });
    }

    const query = `
      INSERT INTO projects (
        project_name, 
        project_description, 
        user_id, 
        deadline, 
        complete_status, 
        creator_id, 
        created_at, 
        updated_at
      ) 
      VALUES ($1, $2, $3, $4, $5, $6, NOW(), NOW()) 
      RETURNING *;
    `;

    const values = [
      project_name,
      project_description || null,
      user_id || null,
      deadline || null,
      complete_status || 'pending',
      creator_id,
    ];

    const result = await createPool.query(query, values);

    return res.status(201).json({
      success: true,
      message: "Project created successfully",
      data: result.rows[0],
    });
  } catch (error) {
    console.log("Project Controller Js AddProject:", error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};


const GetAllProjects = async (req, res) => {
  try {
    const { user_id, creator_id, complete_status } = req.query;

    let query = `SELECT * FROM projects`;
    let values = [];
    let conditions = [];

    if (user_id) {
      values.push(user_id);
      conditions.push(`user_id = $${values.length}`);
    }

    if (creator_id) {
      values.push(creator_id);
      conditions.push(`creator_id = $${values.length}`);
    }

    if (complete_status) {
      values.push(complete_status);
      conditions.push(`complete_status = $${values.length}`);
    }

    if (conditions.length > 0) {
      query += ` WHERE ` + conditions.join(' AND ');
    }

    query += ` ORDER BY created_at DESC;`;

    const result = await createPool.query(query, values);

    return res.status(200).json({
      success: true,
      message: "Projects fetched successfully",
      count: result.rows.length,
      data: result.rows,
    });
  } catch (error) {
    console.log("Project Controller Js GetAllProjects:", error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};


const GetProjectById = async (req, res) => {
  try {
    const { id } = req.params;

    const query = `SELECT * FROM projects WHERE id = $1;`;
    const result = await createPool.query(query, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Project fetched successfully",
      data: result.rows[0],
    });
  } catch (error) {
    console.log("Project Controller Js GetProjectById:", error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};


const UpdateProject = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      project_name,
      project_description,
      deadline,
      complete_status,
    } = req.body;

    const query = `
      UPDATE projects 
      SET 
        project_name = COALESCE($1, project_name),
        project_description = COALESCE($2, project_description),
        deadline = COALESCE($3, deadline),
        complete_status = COALESCE($4, complete_status),
        updated_at = NOW()
      WHERE id = $5
      RETURNING *;
    `;

    const values = [
      project_name || null,
      project_description || null,
      deadline || null,
      complete_status || null,
      id,
    ];

    const result = await createPool.query(query, values);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Project not found for update",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Project updated successfully",
      data: result.rows[0],
    });
  } catch (error) {
    console.log("Project Controller Js UpdateProject:", error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};


const DeleteProject = async (req, res) => {
  try {
    const { id } = req.params;

    const query = `DELETE FROM projects WHERE id = $1 RETURNING *;`;
    const result = await createPool.query(query, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Project not found for deletion",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Project deleted successfully",
      data: result.rows[0],
    });
  } catch (error) {
    console.log("Project Controller Js DeleteProject:", error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};

module.exports = {
  AddProject,
  GetAllProjects,
  GetProjectById,
  UpdateProject,
  DeleteProject,
};