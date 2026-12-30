import type { PanelCommands } from './panel-commands.ts';

type CommandRunner = (run: (commands: PanelCommands) => void) => void;

const callCommand = (group: unknown, commandName: PropertyKey, values: readonly unknown[]): void => {
  if (typeof group !== 'object' || group === null) return;
  const command: unknown = Reflect.get(group, commandName);
  if (typeof command === 'function') Reflect.apply(command, group, values);
};

const deferGroup = (runCommand: CommandRunner, groupName: PropertyKey): object =>
  new Proxy(
    {},
    {
      get:
        (_group, commandName) =>
        (...values: unknown[]) =>
          runCommand((commands) => callCommand(Reflect.get(commands, groupName), commandName, values)),
      ownKeys: () => {
        throw new TypeError('Panel commands cannot be copied');
      },
    },
  );

export function deferCommands(runCommand: CommandRunner): PanelCommands;
export function deferCommands(runCommand: CommandRunner): object {
  return new Proxy({}, { get: (_commands, groupName) => deferGroup(runCommand, groupName) });
}
