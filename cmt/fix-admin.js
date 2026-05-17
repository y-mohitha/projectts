const db = require('./config/db');

async function fix() {
    try {
        await db.query('UPDATE users SET role="admin" WHERE email="admin@university.edu"');
        console.log('Successfully elevated admin@university.edu to admin role');
    } catch(e) {
        console.error(e);
    } finally {
        process.exit(0);
    }
}
fix();
