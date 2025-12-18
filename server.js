const express = require("express");
const mongoose = require("mongoose");
const session = require("express-session");
const MongoStore = require("connect-mongo");
const bodyParser = require("body-parser");
const path = require("path");

const app = express();


const MONGO_URI = "mongodb://127.0.0.1:27017/taskManagerDB";
const PORT = 3000;


app.use(bodyParser.urlencoded({ extended: true }));        
app.use(express.static(path.join(__dirname, "public")));   
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));


mongoose
  .connect(MONGO_URI)
  .then(() => console.log(" MongoDB Connected"))
  .catch((err) => console.error(" MongoDB Error:", err));


app.use(
  session({
    secret: "change-this-secret", 
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({ mongoUrl: MONGO_URI }),
    cookie: { maxAge: 1000 * 60 * 60 * 24 * 7 }, 
  })
);


const authRoutes = require("./routes/auth");
const dashboardRoutes = require("./routes/dashboard");
const adminRoutes = require("./routes/admin");
const taskRoutes = require("./routes/task");   

app.use("/", authRoutes);
app.use("/", dashboardRoutes);
app.use("/", adminRoutes);
app.use("/", taskRoutes);                      


app.get("/", (req, res) => res.redirect("/login"));


app.listen(PORT, () =>
  console.log(` Server running on http://localhost:${PORT}`)
);
