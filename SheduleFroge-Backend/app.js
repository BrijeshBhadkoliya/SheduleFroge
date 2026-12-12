require("dotenv").config({
    quiet: true
});
const express = require("express");
const setUpConnection = require("./config/db.js");
const app = express();
const PORT = process.env.PORT || 8000;

setUpConnection();

app.use("/",require("./router/route.index.js"));

app.listen(PORT, (err)=>{
    if(err){
        console.log("server errror",err)
    }
    console.log(`server is running in http://localhost:${PORT}`);
});