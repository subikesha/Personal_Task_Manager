const express = require("express");
const Task = require("../models/Task");
const User = require("../models/User");
const router = express.Router();


function isAuth(req, res, next) {
  if (req.session.userId) return next();
  res.redirect("/login");
}


router.get("/dashboard", isAuth, async (req, res) => {
  const [tasks, user] = await Promise.all([
    Task.find({ user: req.session.userId }).sort({ createdAt: -1 }),
    User.findById(req.session.userId),
  ]);
  res.render("dashboard", { tasks, user });
});


router.post("/task", isAuth, async (req, res) => {
  const { title, description } = req.body;
  if (!title?.trim()) return res.redirect("/dashboard");
  await Task.create({ title, description, user: req.session.userId });
  res.redirect("/dashboard");
});


router.post("/task/:id/toggle", isAuth, async (req, res) => {
  const task = await Task.findOne({ _id: req.params.id, user: req.session.userId });
  if (task) {
    task.status = task.status === "Pending" ? "Done" : "Pending";
    await task.save();
  }
  res.redirect("/dashboard");
});


router.post("/task/:id/delete", isAuth, async (req, res) => {
  await Task.deleteOne({ _id: req.params.id, user: req.session.userId });
  res.redirect("/dashboard");
});


router.post("/task/:id/edit", isAuth, async (req, res) => {
  const { title, description } = req.body;
  await Task.updateOne(
    { _id: req.params.id, user: req.session.userId },
    { $set: { title: title?.trim() || "Untitled", description: description || "" } }
  );
  res.redirect("/dashboard");
});

module.exports = router;
