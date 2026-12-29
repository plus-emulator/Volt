import type { PluginApi } from '@volt/plugin-api';
import { type Accessor, createMemo, createSignal } from 'solid-js';
import type { CommandView } from './generated/messages.ts';
import { readCommandWord } from './read-command-word.ts';

export interface CommandChoice {
  readonly matches: Accessor<readonly CommandView[]>;
  readonly active: Accessor<CommandView | undefined>;
  readonly highlight: (command: CommandView) => void;
  readonly pick: (command: CommandView) => void;
  readonly hasTakenKey: (event: KeyboardEvent) => boolean;
}

export const createCommandChoice = (
  { isFocused, text, write }: PluginApi['chatField'],
  commands: Accessor<readonly CommandView[]>,
): CommandChoice => {
  const [closedText, setClosedText] = createSignal('');
  const [highlighted, setHighlighted] = createSignal({ text: '', name: '' });

  const word = createMemo(() => (isFocused() && closedText() !== text() ? readCommandWord(text()) : undefined));
  const matches = createMemo(() => {
    const start = word();
    return start === undefined ? [] : commands().filter(({ name }) => name.startsWith(start));
  });
  const activeIndex = createMemo(() => {
    const { name, text: highlightedText } = highlighted();
    return highlightedText === text()
      ? Math.max(
          0,
          matches().findIndex((command) => command.name === name),
        )
      : 0;
  });
  const active = (): CommandView | undefined => matches()[activeIndex()];

  const highlight = ({ name }: CommandView): void => {
    setHighlighted({ text: text(), name });
  };
  const pick = ({ name, usage }: CommandView): void => write(usage === '' ? `:${name}` : `:${name} `);
  const step = (distance: number): void => {
    const command = matches().at((activeIndex() + distance) % matches().length);
    if (command) highlight(command);
  };

  const keyActions = new Map<string, (command: CommandView) => void>([
    ['ArrowDown', () => step(1)],
    ['ArrowUp', () => step(-1)],
    ['Enter', pick],
    ['Escape', () => setClosedText(text())],
    ['Tab', pick],
  ]);

  const hasTakenKey = ({ key, shiftKey }: KeyboardEvent): boolean => {
    const command = active();
    const act = keyActions.get(key);
    if (!command || !act || (key === 'Tab' && shiftKey) || (key === 'Enter' && command.name === word())) return false;
    act(command);
    return true;
  };

  return { matches, active, highlight, pick, hasTakenKey };
};
