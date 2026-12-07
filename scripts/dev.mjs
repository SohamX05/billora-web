import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const npmCmd = process.platform === 'win32' ? 'npm.cmd' : 'npm';

const procs = [
  spawn(npmCmd, ['--prefix', 'server', 'run', 'dev'], { cwd: root, stdio: 'inherit', shell: process.platform === 'win32' }),
  spawn(npmCmd, ['--prefix', 'client', 'run', 'dev'], { cwd: root, stdio: 'inherit', shell: process.platform === 'win32' }),
];

function shutdown(signal) {
  for (const child of procs) {
    if (!child.killed) child.kill(signal);
  }
  process.exit(0);
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
