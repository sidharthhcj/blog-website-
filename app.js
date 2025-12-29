const express = require("express");
const app = express();
const cookieParser = require("cookie-parser");
require("dotenv").config();

// db
const connectDB = require("./config/db.js");

// routes
const authRoute = require("./routers/auth.js");

// middlewares
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());

// ejs
app.set("view engine", "ejs");

// connect db
connectDB();

// routes
app.use("/", authRoute);

// server
app.listen(4000, () => {
  console.log("Server running on http://localhost:4000");
});
