require("dotenv").config({
    quiet: true
});
const express = require("express");
const setUpConnection = require("./config/db.js");
const app = express();
const cors = require("cors")
const PORT = process.env.PORT || 8000;
const session = require('express-session');
app.use(
  cors({
    origin: 'http://localhost:5173',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true})
);

setUpConnection();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/",require("./router/route.index.js"));

app.use(
  session({
    secret: process.env.SESSION_SECRET || 'my_secret_key',
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: false,
      maxAge: 30 * 24 * 60 * 60 * 1000,
    },
  })
);

app.listen(PORT, (err)=>{
    if(err){
        console.log("server errror",err)
    }
    console.log(`server is running in http://localhost:${PORT}`);
});