const express = require("express");
const { LoginShedule } = require("../controller/auth.controller");
const Route =  express.Router();

Route.post("/LoginShude", LoginShedule)

module.exports = Route;