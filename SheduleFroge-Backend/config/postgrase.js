const pg = require("pg");
const { Pool } = pg;

const createPool =  new Pool({
    host:process.env.DB_HOST,
    port:process.env.DB_PORT,
    user:process.env.DB_USER,
    password:process.env.DB_PASSWORD,
    database:process.env.DB_NAME
})
console.log("DB USER:", process.env.DB_USER);
console.log("DB HOST:", process.env.DB_HOST);
console.log("DB PORT:", process.env.DB_PORT);
console.log("DB NAME:", process.env.DB_NAME);

const PgClient =  async () =>{
    try {
        const client = await createPool.connect();
        console.log("PostgreSQL Connected Successfully");
        client.release();
    } catch (error) {
            console.log("Postgrass Connection ERROR", error);
       process.exit(1); 

    }
} 
module.exports = {PgClient , createPool}