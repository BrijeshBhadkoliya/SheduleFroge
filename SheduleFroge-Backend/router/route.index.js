const express = require("express");
const { LoginShedule, Ragister } = require("../controller/auth.controller");
const Route =  express.Router();

Route.post("/auth/login", LoginShedule)
Route.post("/auth/register", Ragister)

module.exports = Route;