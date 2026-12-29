import type { PluginApi } from '@volt/plugin-api';
import { createEffect, For, Show } from 'solid-js';
import type { CommandChoice } from '../command-choice.ts';
import { CommandOption } from '../command-option/command-option.tsx';
import styles from './command-menu.module.css';

interface CommandMenuProps {
  readonly choice: CommandChoice;
  readonly hotel: PluginApi;
}

const LIST_ID = 'command-list';

const identifyOption = (name: string): string => `${LIST_ID}-${name}`;

export const CommandMenu = (props: CommandMenuProps) => {
  const describeCount = (): string => {
    const count = props.choice.matches().length;
    if (count === 0) return '';
    return count === 1 ? props.hotel.text('count.one') : props.hotel.text('count', { count });
  };

  createEffect(
    () => props.choice.active()?.name,
    (name) => {
      props.hotel.chatField.showSuggestions(
        name === undefined ? undefined : { listId: LIST_ID, activeId: identifyOption(name) },
      );
      if (name !== undefined) document.getElementById(identifyOption(name))?.scrollIntoView({ block: 'nearest' });
    },
  );

  return (
    <>
      <output class={styles['count']}>{describeCount()}</output>
      <Show when={props.choice.matches().length > 0}>
        <div
          tabindex="-1"
          id={LIST_ID}
          class={styles['menu']}
          role="listbox"
          aria-label={props.hotel.text('title')}
          onMouseDown={(event) => event.preventDefault()}
        >
          <For each={props.choice.matches()}>
            {(command) => (
              <CommandOption
                id={identifyOption(command.name)}
                command={command}
                isActive={command === props.choice.active()}
                onHighlight={() => props.choice.highlight(command)}
                onPick={() => props.choice.pick(command)}
              />
            )}
          </For>
        </div>
      </Show>
    </>
  );
};
