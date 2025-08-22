import fs from 'fs';
import path from 'path';

const packagePath = './package.json';
const packageData = JSON.parse(fs.readFileSync(packagePath, 'utf8'));

// Add the dev script
packageData.scripts.dev = 'tsx server/index.ts';

// Write back to package.json
fs.writeFileSync(packagePath, JSON.stringify(packageData, null, 2) + '\n');

console.log('Added dev script to package.json');