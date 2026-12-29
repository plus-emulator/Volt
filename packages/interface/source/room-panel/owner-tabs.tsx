import type { Room } from '@volt/world';
import { createSignal, For, Match, onSettled, Show, Switch } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { NavigatorControls } from '../navigator-controls.ts';
import type { OwnershipControls } from '../ownership-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { BannedPlayers } from './banned-players.tsx';
import { FilteredWords } from './filtered-words.tsx';
import { RightsHolders } from './rights-holders.tsx';
import styles from './room-panel.module.css';
import { SettingsForm, type SettingsPage } from './settings-form.tsx';

interface OwnerTabsProps {
  readonly navigation: NavigatorControls;
  readonly controls: OwnershipControls;
  readonly room: Room;
}

type Tab = SettingsPage | 'rights' | 'bans' | 'words';

const TABS: readonly { readonly name: Tab; readonly title: string }[] = [
  { name: 'general', title: 'General' },
  { name: 'access', title: 'Access' },
  { name: 'rules', title: 'Rules' },
  { name: 'club', title: 'Club' },
  { name: 'rights', title: 'Rights' },
  { name: 'bans', title: 'Bans' },
  { name: 'words', title: 'Words' },
];

export const OwnerTabs = (props: OwnerTabsProps) => {
  const [tab, setTab] = createSignal<Tab>('general');
  const settings = followSource(props.controls.ownership, (ownership) => ownership.settings);
  const findPage = (): SettingsPage | undefined => {
    const name = tab();
    return name === 'rights' || name === 'bans' || name === 'words' ? undefined : name;
  };

  onSettled(props.controls.openSettings);

  return (
    <div class={styles['owner']}>
      <div class={styles['tabs']}>
        <For each={TABS}>
          {({ name, title }) => (
            <PushButton isPressed={tab() === name} onPress={() => setTab(name)}>
              {title}
            </PushButton>
          )}
        </For>
      </div>
      <Show when={settings()} fallback={<p class={styles['hint']}>Loading the settings…</p>}>
        {(shown) => <SettingsForm {...props} page={findPage()} settings={shown()} />}
      </Show>
      <Switch>
        <Match when={tab() === 'rights'}>
          <RightsHolders controls={props.controls} />
        </Match>
        <Match when={tab() === 'bans'}>
          <BannedPlayers controls={props.controls} />
        </Match>
        <Match when={tab() === 'words'}>
          <FilteredWords controls={props.controls} />
        </Match>
      </Switch>
    </div>
  );
};
