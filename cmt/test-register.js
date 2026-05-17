require('dotenv').config();
const User = require('./models/User');

async function test() {
    console.log('Starting test...');
    try {
        console.log('Finding user...');
        const user = await User.findByEmail('test@example.com');
        console.log('User found:', user);
        
        console.log('Hashing password and creating user...');
        const id = await User.create('Test Name', `test-${Date.now()}@example.com`, 'testpassword');
        console.log('Created user ID:', id);
        
        console.log('Success!');
    } catch (e) {
        console.error('Error during test:', e);
    } finally {
        process.exit(0);
    }
}

test();
