const db = require("../../db/connection");

exports.createTask = async (req, res) => {
  const { title, description } = req.body;

  if (!title) {
    return res.status(400).json({ message: "Title is required." });
  }

  const userId = req.user.id;

  try {
    const [result] = await db.query(
      "INSERT INTO tasks (user_id, title, description) VALUES (?, ?, ?)",
      [userId, title, description || null],
    );

    res.status(201).json({
      message: "Task created.",
      taskId: result.insertId,
    });
  } catch (err) {
    console.error("createTask error:", err);
    res.status(500).json({ message: "Internal server error." });
  }
};

exports.getMyTasks = async (req, res) => {
  const userId = req.user.id;

  try {
    const [tasks] = await db.query(
      "SELECT id, title, description, status, created_at FROM tasks WHERE user_id = ? ORDER BY created_at DESC",
      [userId],
    );

    res.status(200).json({ tasks });
  } catch (err) {
    console.error("getMyTasks error:", err);
    res.status(500).json({ message: "Internal server error." });
  }
};

exports.updateTask = async (req, res) => {
  const userId = req.user.id;
  const taskId = req.params.id;
  const { title, description, status } = req.body;

  const validStatuses = ["pending", "in_progress", "completed"];
  if (status && !validStatuses.includes(status)) {
    return res.status(400).json({ message: "Invalid status value." });
  }

  try {
    const [result] = await db.query(
      `UPDATE tasks
       SET title = COALESCE(?, title),
           description = COALESCE(?, description),
           status = COALESCE(?, status)
       WHERE id = ? AND user_id = ?`,
      [title || null, description || null, status || null, taskId, userId],
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Task not found." });
    }

    res.status(200).json({ message: "Task updated." });
  } catch (err) {
    console.error("updateTask error:", err);
    res.status(500).json({ message: "Internal server error." });
  }
};

exports.deleteTask = async (req, res) => {
  const userId = req.user.id;
  const taskId = req.params.id;

  try {
    const [result] = await db.query(
      "DELETE FROM tasks WHERE id = ? AND user_id = ?",
      [taskId, userId],
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Task not found." });
    }

    res.status(200).json({ message: "Task deleted." });
  } catch (err) {
    console.error("deleteTask error:", err);
    res.status(500).json({ message: "Internal server error." });
  }
};

exports.getAllTasks = async (req, res) => {
  try {
    const [tasks] = await db.query(
      `SELECT
         t.id,
         t.title,
         t.description,
         t.status,
         t.created_at,
         u.username  AS owner,
         u.email     AS owner_email
       FROM tasks t
       JOIN users u ON t.user_id = u.id
       ORDER BY t.created_at DESC`,
    );
    res.status(200).json({ total: tasks.length, tasks });
  } catch (err) {
    console.error("getAllTasks error:", err);
    res.status(500).json({ message: "Internal server error." });
  }
};
