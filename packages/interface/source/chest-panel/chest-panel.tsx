import { findChestRights, type OpenChest, readChestSettings } from '@volt/world';
import { createMemo, createSignal, Match, Show, Switch } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { Panel } from '../panel/panel.tsx';
import type { SelectOption } from '../select-field/select-field.tsx';
import { TabBar } from '../tab-bar/tab-bar.tsx';
import type { WiredChestControls } from '../wired-chest-controls.ts';
import { ChestCapacity } from './chest-capacity.tsx';
import { ChestContents } from './chest-contents.tsx';
import { ChestNoticeForm } from './chest-notice-form.tsx';
import styles from './chest-panel.module.css';
import { ChestSettingsForm } from './chest-settings-form.tsx';

interface ChestPanelProps {
  readonly controls: WiredChestControls;
  readonly chest: OpenChest;
}

type Page = 'contents' | 'settings' | 'capacity' | 'notices';

const OWNER_PAGES: readonly SelectOption<Page>[] = [
  { value: 'contents', title: 'Contents' },
  { value: 'settings', title: 'Settings' },
  { value: 'capacity', title: 'Capacity' },
  { value: 'notices', title: 'Notices' },
];

const CHEST_TITLES: Readonly<Record<OpenChest['kind'], string>> = {
  credits: 'Credit chest',
  furniture: 'Furniture chest',
};

const NO_PROPERTIES: ReadonlyMap<string, string> = new Map();

export const ChestPanel = (props: ChestPanelProps) => {
  const { commands, player, room, wired } = props.controls;
  const [page, setPage] = createSignal<Page>('contents');
  const furniture = followSource(room, ({ floorFurniture }) => floorFurniture.get(props.chest.furnitureId));
  const isRoomOwner = followSource(room, (source) => source.isOwner);
  const canChangeWired = followSource(wired, (source) => source.canChange);
  const settings = createMemo(() => readChestSettings(furniture()?.properties ?? NO_PROPERTIES));
  const rights = createMemo(() =>
    findChestRights(settings(), {
      isChestOwner: furniture()?.ownerId === player.details?.id,
      isRoomOwner: isRoomOwner(),
      canChangeWired: canChangeWired(),
    }),
  );
  return (
    <Panel title={settings().name || CHEST_TITLES[props.chest.kind]} onClose={commands.close}>
      <div class={styles['chest']}>
        <Show when={rights().canManage}>
          <TabBar tabs={OWNER_PAGES} chosen={page()} onChoose={setPage} />
        </Show>
        <Switch>
          <Match when={page() === 'contents'}>
            <ChestContents {...props} settings={settings()} rights={rights()} />
          </Match>
          <Match when={page() === 'settings'}>
            <ChestSettingsForm {...props} settings={settings()} rights={rights()} />
          </Match>
          <Match when={page() === 'capacity'}>
            <ChestCapacity {...props} settings={settings()} rights={rights()} />
          </Match>
          <Match when={page() === 'notices'}>
            <ChestNoticeForm {...props} settings={settings()} rights={rights()} />
          </Match>
        </Switch>
      </div>
    </Panel>
  );
};
