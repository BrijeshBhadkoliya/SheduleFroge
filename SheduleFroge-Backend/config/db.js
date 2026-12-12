const connectModels = require("../model/model.index");
const runSeeders = require("../Seed/seed.index");
const ConnectDB = require("./mongo");
const {PgClient} = require("./postgrase");

const setUpConnection =  async() => {
try {
  await ConnectDB();
  await PgClient(); 
  await connectModels();
  await runSeeders();
  console.log("Datases is Connected Successfully");
} catch (error) {
  console.log("DB.JS ERROR",error);
}
}

module.exports = setUpConnection;