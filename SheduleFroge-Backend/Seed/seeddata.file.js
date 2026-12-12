const { createPool } = require("../config/postgrase");

const seedMaster = async () => {
    const query = `
        INSERT INTO masters (
            first_name,
            last_name,
            auth_username,
            email,
            mobile,
            password,
            online_status,
            delete_status
        )
        SELECT
            'Admin',
            'Master',
            'masteradmin',
            'admin@scheduleforge.com',
            '9999999999',
            $1,
            FALSE,
            FALSE
        WHERE NOT EXISTS (
            SELECT 1
            FROM masters
            WHERE auth_username = 'masteradmin'
        );
    `;

    try {
        const bcrypt = require("bcryptjs");
        const hashedPassword = await bcrypt.hash("Admin@123", 10);

        await createPool.query(query, [hashedPassword]);

        console.log("Master Seed Completed Successfully");

    } catch (error) {
        console.error("Master Seed Error:", error.message);
        throw error;
    }
};

module.exports = seedMaster;