const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function query(text, params) {
    return await pool.query(text, params);
}

module.exports = { query, pool };
