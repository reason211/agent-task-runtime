# Agent Task Runtime

By [@reason211](https://github.com/reason211) · **English** · [简体中文](README.zh-CN.md) · [☕ Buy me a coffee](https://github.com/reason211/agent-task-runtime/blob/main/FUNDING.md)

Launch background shell commands in isolated tmux sessions from Node.js. Capture terminal output, check process identity and clean up when the host exits. No npm runtime dependencies.

## Quick start

Requires Node.js 20+, `/bin/sh` and `tmux` on PATH. Tested on macOS with tmux 3.6a.

```sh
npm install agent-task-runtime
```

```js
import { setTimeout as wait } from 'node:timers/promises';
import { launch, readLog, isRunning, stop } from 'agent-task-runtime';

const task = launch('echo ready; sleep 30');
try {
  await wait(300);
  if (isRunning(task)) console.log(readLog(task));
} finally {
  stop(task);
}
```

`launch(command, {cwd, keep, wakeFile})` returns a serializable `{pid, socket}` handle. `pid` belongs to the private tmux server. `isAlive(pid)` is a cheap process check; `isRunning(task)` verifies server identity. `readLog` returns recent terminal output, not a permanent log. Management calls are synchronous and intended for low-volume local tools.

- By default a watchdog checks the host PID every 3 seconds. Use `stop(task)` for prompt cleanup. This is best effort, not process supervision across reboots. Detached descendants may outlive the server.
- `keep: true` disables the watchdog. Save the handle and stop it yourself. The host owns persistence, session switching and restarts.
- `wakeFile` sets `PI_TASK_WAKE` for the child. The host must observe that file and decide how to deliver notifications.

**Security:** Commands run under your account with inherited environment variables. Only run trusted commands. This is not a sandbox. Never interpolate untrusted text into a shell command or pass credentials in a command line.

## Related projects

[Pi Live Tasks](https://github.com/reason211/pi-live-tasks) uses this runtime alongside [Agent Wakeup](https://github.com/reason211/agent-wakeup). `npm test` starts real tmux sessions and checks isolation, log capture and cleanup.

## Credit and license

If you use this library, an optional credit in your docs helps others find it:

```md
[![Built with Agent Task Runtime](https://img.shields.io/badge/Built_with-Agent_Task_Runtime-15803d)](https://github.com/reason211/agent-task-runtime)
```

The badge and donations are optional. See [NOTICE](NOTICE) for attribution. Version 0.1.0 remains under [MIT](LICENSE-MIT).

[Apache-2.0](LICENSE) · [Report an issue](https://github.com/reason211/agent-task-runtime/issues) · [Support development](https://github.com/reason211/agent-task-runtime/blob/main/FUNDING.md)
