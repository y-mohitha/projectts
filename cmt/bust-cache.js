const fs = require('fs');
const path = require('path');
const dir = path.join(__dirname, 'public');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.html'));

files.forEach(f => {
    const fullPath = path.join(dir, f);
    let content = fs.readFileSync(fullPath, 'utf8');
    content = content.replace(/\.js\?v=\d+/g, '.js?v=7');
    content = content.replace(/\.css\?v=\d+/g, '.css?v=7');
    fs.writeFileSync(fullPath, content);
});
console.log('Successfully updated cache buster to v=7');
