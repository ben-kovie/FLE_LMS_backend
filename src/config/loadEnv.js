import dotenv from "dotenv";

// This file's ONLY job is to load environment variables, and it must be the
// very first thing imported in server.js. ES module imports are always
// fully resolved and executed before any other top-level code in the
// importing file runs - so calling dotenv.config() directly inside
// server.js, after other imports (like `import app from "./app.js"`), is
// too late: those other modules (e.g. sendEmail.js, which builds its
// Nodemailer transporter at module load time) already ran with empty
// process.env values by the time config() executed. Importing this file
// first guarantees env vars are loaded before anything else even starts
// evaluating.
dotenv.config({ path: "./src/config/.env" });
