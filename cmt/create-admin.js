const User = require('./models/User');
const db = require('./config/db');

async function createAdmin() {
    try {
        try {
            await db.query("ALTER TABLE users ADD COLUMN role VARCHAR(50) DEFAULT 'participant'");
            console.log("Added role column.");
        } catch (e) {
            // Already exists or other error
        }
        
        try {
            const id = await User.create('System Admin', 'admin@university.edu', 'admin123');
            await db.query('UPDATE users SET role="admin" WHERE id=?', [id]);
            console.log('Admin account created successfully: admin@university.edu / admin123');
        } catch(e) {
            console.log('Admin already exists.');
        }
    } catch (e) {
        console.error('Error creating admin (might already exist):', e.message);
    } finally {
        process.exit(0);
    }
}
createAdmin();
