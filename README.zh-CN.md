# Agent Task Runtime

作者 [@reason211](https://github.com/reason211) · [English](README.md) · **简体中文** · [☕ 请我喝杯咖啡](FUNDING.md)

在 Node.js 中启动独立的后台终端任务，读取最近的输出，并在主程序退出时清理进程。没有额外 npm 运行依赖，需要 Node.js 20 或更新版本、`/bin/sh` 和可从终端调用的 `tmux`。已在 macOS 和 tmux 3.6a 上测试。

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

`launch` 返回可保存的 `{pid, socket}`，其中 `pid` 属于专用终端服务。`isAlive(pid)` 检查进程，`isRunning(task)` 还会核对服务身份。`readLog` 读取最近的终端输出，不会永久保存日志。管理操作是同步的，适合本地低频调用。

- 默认每 3 秒检查主程序是否仍在运行，建议正常退出前主动调用 `stop`。子进程如果主动脱离终端，可能不会跟随停止。
- `keep: true` 允许主程序退出后继续运行，需要自己保存任务信息并负责停止。会话恢复和重新启动由调用方负责。
- 传入 `wakeFile` 后脚本能通过 `PI_TASK_WAKE` 获得信号文件路径，调用方负责检测和通知。

**安全提示：** 命令继承本机账号权限和环境变量，没有沙箱隔离。只运行可信命令，不要把外部输入拼进命令或在命令中写密钥。

[Pi Live Tasks](https://github.com/reason211/pi-live-tasks) 将本库与 [Agent Wakeup](https://github.com/reason211/agent-wakeup) 配合使用。运行 `npm test` 会启动真实终端任务，验证隔离、日志和清理。

新版采用 [Apache 2.0 许可](LICENSE)，署名见 [NOTICE](NOTICE)。0.1.0 版仍按 [MIT](LICENSE-MIT) 授权。欢迎在文档里使用[项目徽章](README.md#credit-and-license)，也欢迎[请我喝杯咖啡](FUNDING.md)，两者都完全自愿。
