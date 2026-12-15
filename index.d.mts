// Copyright 2026 reason211 and contributors · https://github.com/reason211/agent-task-runtime
// SPDX-License-Identifier: Apache-2.0
export interface Task { pid: number; socket: string }
export function launch(command: string, options?: { cwd?: string; keep?: boolean; wakeFile?: string }): Task;
export function isAlive(pid: number): boolean;
export function isRunning(task: Task): boolean;
export function readLog(task: Task): string;
export function stop(task: Task): void;
