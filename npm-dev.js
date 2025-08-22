#!/usr/bin/env node
// Temporary npm dev script wrapper
const { spawn } = require('child_process');
const server = spawn('node', ['dev.js'], { stdio: 'inherit' });
server.on('close', (code) => process.exit(code));
process.on('SIGINT', () => server.kill('SIGINT'));
process.on('SIGTERM', () => server.kill('SIGTERM'));
