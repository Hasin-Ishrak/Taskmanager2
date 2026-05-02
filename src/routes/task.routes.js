const express = require("express");
const router = express.Router();
const taskController = require("../controllers/task.controller");
const { verifyToken, isAdmin } = require("../middleware/auth.middleware");

router.post("/", verifyToken, taskController.createTask);
router.get("/", verifyToken, taskController.getMyTasks);
router.put("/:id", verifyToken, taskController.updateTask);
router.delete("/:id", verifyToken, taskController.deleteTask);

router.get("/admin/all", verifyToken, isAdmin, taskController.getAllTasks);

module.exports = router;
