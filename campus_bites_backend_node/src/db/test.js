const pool = require("./index");

pool.query("SELECT NOW()")
  .then(res => {
    console.log("DB connected at:", res.rows[0].now);
    process.exit(0);
  })
  .catch(err => {
    console.error("DB connection failed:", err);
    process.exit(1);
  });
