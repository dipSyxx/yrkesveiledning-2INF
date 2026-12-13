import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const api = spawn(process.execPath, ['--env-file-if-exists=.env', 'src/server.mjs', '--demo'], {
  cwd: new URL('../backend/', import.meta.url),
  stdio: 'inherit',
});
const web = spawn(
  process.execPath,
  ['node_modules/vite/bin/vite.js', 'frontend', '--host', '127.0.0.1', '--strictPort'],
  {
    cwd: root,
    stdio: 'inherit',
  },
);
const processes = [api, web];
for (const child of processes) {
  child.on('exit', (code) => {
    for (const other of processes) if (other !== child && other.exitCode === null) other.kill();
    if (code) process.exitCode = code;
  });
}
for (const signal of ['SIGTERM', 'SIGINT']) {
  process.on(signal, () => {
    for (const child of processes) child.kill(signal);
  });
}
