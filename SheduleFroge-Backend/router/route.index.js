const express = require("express");
const { LoginShedule, Ragister, GoogleAuth, SendOtp, ResetPassword } = require("../controller/auth.controller");
const verifyAndCheckAdmin = require("../middleware/auth.middleware");
const Route =  express.Router();



Route.use("/tasks" ,verifyAndCheckAdmin , require("./User/route.taskRoutes"));
Route.use("/product" ,verifyAndCheckAdmin ,require("./User/route.projectRoutes"));
Route.use("/subuser" ,verifyAndCheckAdmin , require("./User/route.subuser"));
Route.use("/role" ,verifyAndCheckAdmin ,require("./User/route.roleRoutes"));
Route.use("/settings" ,verifyAndCheckAdmin ,require("./User/route.settings"));
// Route.use("/user", verifyAndCheckAdmin , require("./User/route.taskRoutes"));

// Authentication

Route.post("/auth/login", LoginShedule);
Route.post("/auth/register", Ragister);
Route.post("/auth/google", GoogleAuth);
Route.post("/auth/sendotp", SendOtp);
Route.post("/auth/reset-password",  ResetPassword);

module.exports = Route;