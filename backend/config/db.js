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
pool.query(`
    SELECT
        current_database() AS database,
        current_schema() AS schema,
        current_user AS username,
        current_setting('search_path') AS search_path,
        to_regclass('public.customers') AS customers_table,
        to_regclass('public.orders') AS orders_table
`)
.then(result => {
    console.log('DATABASE DIAGNOSTIC:', result.rows[0]);
})
.catch(err => {
    console.error('DATABASE DIAGNOSTIC ERROR:', err.message);
});

module.exports = pool;