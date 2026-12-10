const express = require("express");
require("dotenv").config({quiet: true});
const app = express();
const PORT = process.env.PORT || 8000;



app.use("/",require("./router/route.index.js"));

app.listen(PORT, (err)=>{
    if(err){
        console.log("server errror",err)
    }
    console.log(`server is running in http://localhost:${PORT}`);
});