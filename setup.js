const fs = require("fs");
const path = require("path");
const pool = require("./db");

(async () => {
  try {
    for (const file of ["schema.sql", "seed.sql"]) {
      await pool.query(fs.readFileSync(path.join(__dirname, file), "utf8"));
      console.log(`Ran ${file}`);
    }
    console.log("Database ready.");
  } catch (error) {
    console.error("Setup failed:", error.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
})();