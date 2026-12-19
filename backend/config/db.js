const { Pool } = require('pg');

const databaseUrl = process.env.DATABASE_URL;

const connectionConfig = databaseUrl
    ? { connectionString: databaseUrl }
    : {
        user: process.env.DB_USER,
        database: process.env.DB_NAME,
        password: process.env.DB_PASSWORD,
        host: process.env.DB_HOST,
        port: Number(process.env.DB_PORT) || 5432,
    };

const pool = new Pool({
    ...connectionConfig,
    connectionTimeoutMillis: 5000,
    idleTimeoutMillis: 30000,
    statement_timeout: 10000,
});

pool.on('error', (err) => {
    console.error('Unexpected PostgreSQL pool error:', err);
});

module.exports = pool;