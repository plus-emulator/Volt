import type { Friends, Room } from '@volt/world';
import { createSignal, Match, onSettled, Show, Switch } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { NavigatorControls } from '../navigator-controls.ts';
import type { OwnershipControls } from '../ownership-controls.ts';
import type { SelectOption } from '../select-field/select-field.tsx';
import { TabBar } from '../tab-bar/tab-bar.tsx';
import { FilteredWords } from './filtered-words.tsx';
import { RightsHolders } from './rights-holders.tsx';
import styles from './room-panel.module.css';
import { SettingsForm, type SettingsPage } from './settings-form.tsx';

interface OwnerTabsProps {
  readonly navigation: NavigatorControls;
  readonly controls: OwnershipControls;
  readonly friends: Friends;
  readonly room: Room;
}

type Tab = SettingsPage | 'rights' | 'words';

const TABS: readonly SelectOption<Tab>[] = [
  { value: 'general', title: 'General' },
  { value: 'access', title: 'Access' },
  { value: 'rights', title: 'Rights' },
  { value: 'club', title: 'Club' },
  { value: 'rules', title: 'Rules' },
  { value: 'words', title: 'Words' },
];

export const OwnerTabs = (props: OwnerTabsProps) => {
  const { roomId } = props.room.visit;
  const [tab, setTab] = createSignal<Tab>('general');
  const settings = followSource(props.controls.ownership, (ownership) => ownership.findSettings(roomId));
  const hasGroup = followSource(props.room, ({ policies }) => policies.group !== undefined);
  const findPage = (): SettingsPage | undefined => {
    const name = tab();
    return name === 'rights' || name === 'words' ? undefined : name;
  };

  onSettled(() => props.controls.openSettings(roomId));

  return (
    <div class={styles['owner']}>
      <TabBar tabs={TABS} chosen={tab()} onChoose={setTab} />
      <Show when={settings()} fallback={<p class={styles['hint']}>Loading the settings…</p>}>
        {(shown) => (
          <SettingsForm
            {...props}
            isInside
            hasGroup={hasGroup()}
            page={findPage()}
            settings={shown()}
            onDelete={() => props.controls.deleteRoom(roomId)}
          />
        )}
      </Show>
      <Switch>
        <Match when={tab() === 'rights'}>
          <RightsHolders controls={props.controls} friends={props.friends} />
        </Match>
        <Match when={tab() === 'words'}>
          <FilteredWords controls={props.controls} />
        </Match>
      </Switch>
    </div>
  );
};
