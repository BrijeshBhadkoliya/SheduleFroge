const mongoose = require("mongoose");

const ConnectDB = async() => {
   try {
        const conn = await mongoose.connect(process.env.MONGOURI);
        console.log(`MongoDB Connected: ${conn.connection.host}`);
   } catch (error) {
    console.log("MongoDB Connection Error", error);
       process.exit(1); 
   }
}
module.exports = ConnectDB;