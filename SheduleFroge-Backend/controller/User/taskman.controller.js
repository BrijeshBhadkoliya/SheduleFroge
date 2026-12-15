const { createPool } = require('../../config/postgrase.js');

const AddTask = async (req, res) => {
  try {
    const {
      task_name,
      task_description,
      project_id,
      assign_id,
      deadline,
      complete_status,
      creator_id,
    } = req.body;

    if (!task_name || !creator_id) {
      return res.status(400).json({
        success: false,
        message: "task_name and creator_id are required",
      });
    }

    const query = `
      INSERT INTO tasks (
        task_name, 
        task_description, 
        project_id, 
        assign_id, 
        deadline, 
        complete_status, 
        creator_id, 
        created_at, 
        updated_at
      ) 
      VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), NOW()) 
      RETURNING *;
    `;

    const values = [
      task_name,
      task_description || null,
      project_id,
      assign_id || null,
      deadline || null,
      complete_status || 'pending',
      creator_id,
    ];

    const result = await createPool.query(query, values);

    return res.status(201).json({
      success: true,
      message: "Task created successfully",
      data: result.rows[0],
    });
  } catch (error) {
    console.log("Task Controller Js AddTask:", error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};


const GetAllTasks = async (req, res) => {
  try {
    const { project_id, assign_id } = req.query;

    let query = `SELECT * FROM tasks`;
    let values = [];
    let conditions = [];

    if (project_id) {
      values.push(project_id);
      conditions.push(`project_id = $${values.length}`);
    }

    if (assign_id) {
      values.push(assign_id);
      conditions.push(`assign_id = $${values.length}`);
    }

    if (conditions.length > 0) {
      query += ` WHERE ` + conditions.join(' AND ');
    }

    query += ` ORDER BY created_at DESC;`;

    const result = await createPool.query(query, values);

    return res.status(200).json({
      success: true,
      message: "Tasks fetched successfully",
      count: result.rows.length,
      data: result.rows,
    });
  } catch (error) {
    console.log("Task Controller Js GetAllTasks:", error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};


const GetTaskById = async (req, res) => {
  try {
    const { id } = req.params;

    const query = `SELECT * FROM tasks WHERE id = $1;`;
    const result = await createPool.query(query, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Task fetched successfully",
      data: result.rows[0],
    });
  } catch (error) {
    console.log("Task Controller Js GetTaskById:", error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};


const UpdateTask = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      task_name,
      task_description,
      project_id,
      assign_id,
      deadline,
      complete_status,
    } = req.body;


    const query = `
      UPDATE tasks 
      SET 
        task_name = COALESCE($1, task_name),
        task_description = COALESCE($2, task_description),
        project_id = COALESCE($3, project_id),
        assign_id = COALESCE($4, assign_id),
        deadline = COALESCE($5, deadline),
        complete_status = COALESCE($6, complete_status),
        updated_at = NOW()
      WHERE id = $7
      RETURNING *;
    `;

    const values = [
      task_name || null,
      task_description || null,
      project_id || null,
      assign_id || null,
      deadline || null,
      complete_status || null,
      id,
    ];

    const result = await createPool.query(query, values);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Task not found for update",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Task updated successfully",
      data: result.rows[0],
    });
  } catch (error) {
    console.log("Task Controller Js UpdateTask:", error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};


const DeleteTask = async (req, res) => {
  try {
    const { id } = req.params;

    const query = `DELETE FROM tasks WHERE id = $1 RETURNING *;`;
    const result = await createPool.query(query, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Task not found for deletion",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Task deleted successfully",
      data: result.rows[0],
    });
  } catch (error) {
    console.log("Task Controller Js DeleteTask:", error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};

module.exports = {
  AddTask,
  GetAllTasks,
  GetTaskById,
  UpdateTask,
  DeleteTask
};