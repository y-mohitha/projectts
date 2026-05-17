const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

async function initDb() {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || 'MySql@1234',
            port: process.env.DB_PORT || 3309,
            multipleStatements: true
        });

        console.log('Connected to MySQL. Setting up database...');

        const sql = fs.readFileSync(path.join(__dirname, 'database.sql'), 'utf-8');

        await connection.query(sql);
        console.log('Database and tables created successfully.');

        await connection.end();
        process.exit(0);
    } catch (error) {
        console.error('Failed to initialize database:', error);
        process.exit(1);
    }
}

initDb();
