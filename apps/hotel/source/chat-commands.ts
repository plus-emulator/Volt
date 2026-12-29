import type { ControlSources } from './hotel-controls.ts';

const COMMAND_START = /^(?::|;d(?: |$)|_?o\/|_b(?: |$))/i;

export const createCommandReader =
  (sources: ControlSources) =>
  async (line: string): Promise<string> => {
    if (!COMMAND_START.test(line)) return line;
    const { runChatCommand } = await import('./run-chat-command.ts');
    return runChatCommand(line, sources);
  };
