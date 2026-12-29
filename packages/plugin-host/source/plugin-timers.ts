import type { PluginApi } from '@volt/plugin-api';
import type { PluginRun } from './plugin-run.ts';

export const createPluginTimers = (run: PluginRun): Pick<PluginApi, 'repeat' | 'wait'> => ({
  repeat: (milliseconds, onTurn) => {
    const timer = setInterval(run.protect(onTurn), milliseconds);
    return run.keep(() => clearInterval(timer));
  },
  wait: (milliseconds, onEnd) => {
    const timer = setTimeout(() => {
      stop();
      run.protect(onEnd)();
    }, milliseconds);
    const stop = run.keep(() => clearTimeout(timer));
    return stop;
  },
});
