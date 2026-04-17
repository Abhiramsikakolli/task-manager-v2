const express = require("express");
const router = express.Router();
const Task = require("../models/Task");
const auth = require("../middleware/auth");

// All routes protected
router.use(auth);

// GET /tasks
router.get("/", async (req, res) => {
  const { filter } = req.query;
  const query = { user: req.userId };

  if (filter === "completed") query.completed = true;
  else if (filter === "incomplete") query.completed = false;

  try {
    const tasks = await Task.find(query).sort({ createdAt: -1 });
    res.json({ data: tasks });
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

// POST /tasks
router.post("/", async (req, res) => {
  const { title, notes = "" } = req.body;

  if (!title || typeof title !== "string" || !title.trim())
    return res.status(400).json({ error: "title is required and must be a non-empty string" });
  if (title.trim().length > 200)
    return res.status(400).json({ error: "title must not exceed 200 characters" });
  if (notes.length > 2048)
    return res.status(400).json({ error: "notes must not exceed 2048 characters" });

  try {
    const task = await Task.create({ user: req.userId, title: title.trim(), notes });
    res.status(201).json({ data: task });
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

// PATCH /tasks/:id
router.patch("/:id", async (req, res) => {
  const { completed, title, notes } = req.body;

  if (completed !== undefined && typeof completed !== "boolean")
    return res.status(400).json({ error: "completed must be a boolean" });
  if (title !== undefined && (typeof title !== "string" || !title.trim()))
    return res.status(400).json({ error: "title must be a non-empty string" });
  if (title && title.trim().length > 200)
    return res.status(400).json({ error: "title must not exceed 200 characters" });
  if (notes !== undefined && notes.length > 2048)
    return res.status(400).json({ error: "notes must not exceed 2048 characters" });

  try {
    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, user: req.userId },
      { ...(title && { title: title.trim() }), ...(notes !== undefined && { notes }), ...(completed !== undefined && { completed }) },
      { new: true }
    );
    if (!task) return res.status(404).json({ error: "Task not found" });
    res.json({ data: task });
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

// DELETE /tasks/:id
router.delete("/:id", async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.userId });
    if (!task) return res.status(404).json({ error: "Task not found" });
    res.json({ message: "Task deleted successfully" });
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
