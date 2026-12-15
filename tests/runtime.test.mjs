import test from 'node:test';
import assert from 'node:assert/strict';
import { setTimeout as wait } from 'node:timers/promises';
import { launch, isRunning, readLog, stop } from '../index.mjs';

test('private tasks, environment, log capture, identity check and cleanup', async t => {
  const a = launch('echo "$PI_TASK_WAKE"; sleep 30', {wakeFile:'/tmp/example marker'});
  t.after(() => stop(a));
  const b = launch('sleep 30', {keep:true});
  t.after(() => stop(b));
  for (let i=0;i<20 && !readLog(a).includes('example marker');i++) await wait(100);
  assert.match(readLog(a), /example marker/);
  assert.throws(() => stop({...a,pid:b.pid}), /mismatch/);
  assert.ok(isRunning(a));
  stop(a);
  for (let i=0;i<20 && isRunning(a);i++) await wait(100);
  assert.ok(!isRunning(a) && isRunning(b));
});
