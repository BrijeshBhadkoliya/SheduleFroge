const express = require("express");
const { LoginShedule, Ragister } = require("../controller/auth.controller");
const verifyAndCheckAdmin = require("../middleware/auth.middleware");
const Route =  express.Router();



Route.use("/user" , require("./User/route.taskRoutes"));
Route.use("/product" , require("./User/route.projectRoutes"));
Route.use("/subuser" , require("./User/route.subuser"));
// Route.use("/user", verifyAndCheckAdmin , require("./User/route.taskRoutes"));

// Authentication

Route.post("/auth/login", LoginShedule);
Route.post("/auth/register", Ragister);

module.exports = Route;