
const seedSubData = require("./seeddata.file");

const runSeeders = async () => {
    try {
        await seedSubData();

        console.log("All Seeders Executed Successfully");
    } catch (error) {
        console.error("Seeder Error:", error.message);
        throw error;
    }
};

module.exports = runSeeders;
