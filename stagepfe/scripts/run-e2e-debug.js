#!/usr/bin/env node
const { spawn } = require('child_process');
const http = require('http');

const PORT = process.env.E2E_PORT || 4200;
const BASE = `http://localhost:${PORT}`;

function waitForServer(url, timeout = 60000) {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    const attempt = () => {
      http.get(url, res => {
        resolve();
      }).on('error', () => {
        if (Date.now() - start > timeout) return reject(new Error('timeout waiting for server'));
        setTimeout(attempt, 500);
      });
    };
    attempt();
  });
}

console.log('Starting Angular dev server (npm run start:e2e) ...');
const server = spawn(process.platform === 'win32' ? 'npm.cmd' : 'npm', ['run', 'start:e2e'], {
  stdio: 'inherit',
  shell: false,
  env: process.env,
});

waitForServer(BASE + '/')
  .then(() => {
    console.log('Server is up — running headful debug test');
    const env = Object.assign({}, process.env, { E2E_HEADLESS: 'false', E2E_KEEP_BROWSER: 'true', E2E_BASE_URL: BASE });
    const mocha = spawn(process.platform === 'win32' ? 'npx.cmd' : 'npx', ['mocha', './e2e-selenium/debug.spec.js', '--timeout', '120000'], {
      stdio: 'inherit',
      env,
      shell: false,
    });

    mocha.on('exit', (code) => {
      console.log('Mocha exited with code', code);
      // when KEEP_BROWSER is true, do not kill server — user will close browser and server manually
      const keep = (process.env.E2E_KEEP_BROWSER || '').toLowerCase() === 'true' || env.E2E_KEEP_BROWSER === 'true';
      if (!keep) {
        console.log('Killing dev server');
        server.kill();
      } else {
        console.log('E2E_KEEP_BROWSER=true — leaving dev server running so you can inspect the browser');
      }
    });

    mocha.on('error', (err) => {
      console.error('Mocha spawn error', err);
      server.kill();
    });
  })
  .catch(err => {
    console.error('Server did not start:', err);
    server.kill();
    process.exit(1);
  });
