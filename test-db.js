require("dotenv").config();

const { Client } = require("pg");

async function testConnection() {
    const client = new Client({
        connectionString: process.env.DATABASE_URL,
        ssl: {
            rejectUnauthorized: false
        },
        connectionTimeoutMillis: 30000
    });

    try {
        console.log("Connecting to Supabase...");

        await client.connect();

        console.log("SUCCESS! Database connected.");

        const result = await client.query(
            "SELECT current_database(), NOW()"
        );

        console.log("Database:", result.rows[0].current_database);
        console.log("Time:", result.rows[0].now);

    } catch (error) {
        console.log("CONNECTION FAILED");
        console.log("Error code:", error.code);
        console.log("Error message:", error.message);

    } finally {
        await client.end().catch(() => {});
    }
}

testConnection();