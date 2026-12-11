const ConnectDB = require("./mongo");
const PgClient = require("./postgrase");

const setUpConnection =  async() => {
try {
  await ConnectDB();
  await PgClient(); 
  console.log("Datases is Connected Successfully");
} catch (error) {
  console.log("DB.JS ERROR",error);
}
}

module.exports = setUpConnection;