const express = require("express");
const Task = require("../models/Task");
const { isAuthenticated } = require("../middleware/auth");
const router = express.Router();


function ensureAdmin(req, res, next) {
  if (req.session && req.session.role === "admin") {
    return next();
  }
  res.redirect("/login");
}


router.get("/admin-dashboard", isAuthenticated, ensureAdmin, async (req, res) => {
  try {
    const tasks = await Task.find().populate("user", "username");  
    res.render("admin-dashboard", { tasks });
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
});

module.exports = router;
