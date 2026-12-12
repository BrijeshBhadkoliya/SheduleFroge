const createTables = require("./initTables");

const connectModels = async () => {
    try {
        await createTables();
        console.log("All Models Connected Successfully");
    } catch (error) {
        console.error("Model Connection Error:", error.message);
        throw error;
    }
};

module.exports = connectModels;