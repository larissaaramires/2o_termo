const mysql = require('mysql2/promise');

const pool = mysql.createPool({
    host: 'localhost',
    port: 3306,
    user: 'root',
    password: "Liv#mysql09",
    database: 'GARAGE_PRIME',
    waitForConnections: true,
    connectionLimit: 10,
    dateStrings: true
});

module.exports = pool;