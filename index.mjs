// Copyright 2026 reason211 and contributors · https://github.com/reason211/agent-task-runtime
// SPDX-License-Identifier: Apache-2.0
import { randomUUID } from 'node:crypto';
import { execFileSync } from 'node:child_process';

export function isAlive(pid) {
  if (!Number.isSafeInteger(pid) || pid <= 1) return false;
  try { process.kill(pid, 0); return true; }
  catch (error) { return error.code !== 'ESRCH'; }
}

function mux(socket, ...args) {
  if (!/^pitask-[a-f0-9-]{36}$/.test(socket)) throw Error('Invalid task socket ID.');
  const env = { ...process.env };
  delete env.TMUX;
  delete env.TMUX_PANE;
  return execFileSync('tmux', ['-L', socket, '-f', '/dev/null', ...args], {
    encoding: 'utf8', timeout: 2500, stdio: ['ignore', 'pipe', 'pipe'], env,
  });
}

export function launch(command, {cwd = process.cwd(), keep = false, wakeFile} = {}) {
  if (typeof command !== 'string' || !command.trim()) throw TypeError('Expected a shell command.');
  const socket = 'pitask-' + randomUUID();
  // Pass the command as an argument, never interpolate it into the watchdog.
  const guard = `(while kill -0 ${process.pid} 2>/dev/null; do sleep 3; done; tmux -L ${socket} kill-server) </dev/null >/dev/null 2>&1 &\nexec /bin/sh -c "$1"`;
  const args = keep ? [command] : [guard, 'agent-task', command];
  const env = wakeFile ? ['-e', `PI_TASK_WAKE=${wakeFile}`] : [];
  const pid = Number(mux(socket, 'new-session', '-d', '-s', 'job', '-P', '-F', '#{pid}', '-c', cwd, ...env, '--', '/bin/sh', '-c', ...args).trim());
  if (!Number.isSafeInteger(pid) || pid <= 1) throw Error('Failed to start the background process.');
  return {pid, socket};
}

export function isRunning({pid, socket}) {
  if (!isAlive(pid)) return false;
  try { return Number(mux(socket, 'display-message', '-p', '#{pid}')) === pid; }
  catch { return false; }
}

export function readLog({socket}) {
  return mux(socket, 'capture-pane', '-pt', 'job', '-S', '-30').trimEnd();
}

export function stop({pid, socket}) {
  if (!isAlive(pid)) return;
  try {
    if (Number(mux(socket, 'display-message', '-p', '#{pid}')) !== pid)
      throw Error('Task identity mismatch.');
    mux(socket, 'kill-server');
  } catch (error) { if (isAlive(pid)) throw error; }
}
