import { LookButton, type PluginApi, TextField, VirtualList } from '@volt/plugin-api';
import { createMemo, createSignal, Match, Show, Switch } from 'solid-js';
import { CommandRow } from '../command-row/command-row.tsx';
import type { CommandView } from '../generated/messages.ts';
import styles from './command-panel.module.css';

interface CommandPanelProps {
  readonly commands: readonly CommandView[];
  readonly hotel: PluginApi;
  readonly onPick: (command: CommandView) => void;
  readonly onClose: () => void;
}

const LIKELY_ROW_HEIGHT = 42;
const INTRO_ROW = 0;
const SEARCH_ROW = 1;
const FIRST_COMMAND_ROW = 2;

export const CommandPanel = (props: CommandPanelProps) => {
  const { text } = props.hotel;
  const [search, setSearch] = createSignal('');
  const foundCommands = createMemo(() => {
    const word = search().trim().toLowerCase();
    return props.commands.filter(({ description, name, usage }) =>
      `:${name}\n${usage}\n${description}`.toLowerCase().includes(word),
    );
  });
  const findCommand = (row: number): CommandView | undefined => foundCommands()[row - FIRST_COMMAND_ROW];
  const drawCommand = (row: number) => (
    <Show when={findCommand(row)} fallback={<p class={styles['note']}>{text('list.none')}</p>}>
      {(command) => <CommandRow command={command()} isShaded={row % 2 === 1} onPick={() => props.onPick(command())} />}
    </Show>
  );
  return (
    <div class={styles['panel']}>
      <div class={styles['list']}>
        <VirtualList
          count={FIRST_COMMAND_ROW + Math.max(1, foundCommands().length)}
          likelyRowHeight={LIKELY_ROW_HEIGHT}
          keyOf={(row) => findCommand(row)?.name ?? row}
        >
          {(row) => (
            <div class={styles['row']}>
              <Switch fallback={drawCommand(row)}>
                <Match when={row === INTRO_ROW}>
                  <p class={styles['note']}>{text('list.intro')}</p>
                </Match>
                <Match when={row === SEARCH_ROW}>
                  <TextField type="text" label={text('list.search')} text={search()} onInput={setSearch} />
                </Match>
              </Switch>
            </div>
          )}
        </VirtualList>
      </div>
      <div class={styles['end']}>
        <LookButton look="thick" isMainAction onPress={props.onClose}>
          {text('list.close')}
        </LookButton>
      </div>
    </div>
  );
};
