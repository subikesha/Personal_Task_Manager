const express = require("express");
const bcrypt = require("bcryptjs");
const User = require("../models/User");

const router = express.Router();


router.get("/register", (req, res) => {
  res.render("register", { error: null });
});


router.post("/register", async (req, res) => {
  try {
    const { username, password, role } = req.body;  
    if (!username?.trim() || !password?.trim()) {
      return res.render("register", { error: "Username & password are required." });
    }

    const existing = await User.findOne({ username: username.toLowerCase().trim() });
    if (existing) {
      return res.render("register", { error: "Username already exists." });
    }

    const hashed = await bcrypt.hash(password, 10);

   
    const user = new User({ 
      username: username.toLowerCase().trim(), 
      password: hashed, 
      role: role || "employee" 
    });

    await user.save();

    res.redirect("/login");
  } catch (err) {
    console.error(err);
    res.render("register", { error: "Registration failed. Try again." });
  }
});


router.get("/login", (req, res) => {
  res.render("login", { error: null });
});


router.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body;
    const user = await User.findOne({ username: username.toLowerCase().trim() });
    if (!user) return res.render("login", { error: "User not found." });

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.render("login", { error: "Invalid password." });

  
    req.session.userId = user._id;
    req.session.role = user.role;  

    
    if (user.role === "admin") {
      return res.redirect("/admin-dashboard");
    }

    res.redirect("/dashboard");
  } catch (err) {
    console.error(err);
    res.render("login", { error: "Login failed. Try again." });
  }
});


router.get("/logout", (req, res) => {
  req.session.destroy(() => res.redirect("/login"));
});

module.exports = router;
