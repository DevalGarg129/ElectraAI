const { spawn } = require('child_process');
const path = require('path');

const services = [
    { name: 'Auth Service', dir: 'microservices/auth-service', port: 5001 },
    { name: 'Assistant Service', dir: 'microservices/assistant-service', port: 5002 },
    { name: 'Analytics Service', dir: 'microservices/analytics-service', port: 5003 },
];

console.log('🚀 ElectraAI Microservices Orchestrator Starting...');
console.log('----------------------------------------------------');

services.forEach(service => {
    const serviceProcess = spawn('node', ['server.js'], {
        cwd: path.join(__dirname, service.dir),
        shell: true,
        stdio: 'inherit'
    });

    serviceProcess.on('error', (err) => {
        console.error(`❌ [${service.name}] failed to start:`, err);
    });

    console.log(`✅ [${service.name}] Initialized on Port ${service.port}`);
});

console.log('----------------------------------------------------');
console.log('Use Ctrl+C to stop all services.');
