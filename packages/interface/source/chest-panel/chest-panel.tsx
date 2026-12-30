import { findChestRights, isRoomOwner, type OpenChest, readChestSettings } from '@volt/world';
import { createMemo, createSignal, Match, Show, Switch } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import type { SelectOption } from '../select-field/select-field.tsx';
import { TabBar } from '../tab-bar/tab-bar.tsx';
import { TransactionLog } from '../transaction-log/transaction-log.tsx';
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

type Page = 'contents' | 'log' | 'settings' | 'capacity' | 'notices';

const CONTENTS_PAGE: SelectOption<Page> = { value: 'contents', title: 'Contents' };
const LOG_PAGE: SelectOption<Page> = { value: 'log', title: 'Log' };
const OWNER_PAGES: readonly SelectOption<Page>[] = [
  { value: 'settings', title: 'Settings' },
  { value: 'capacity', title: 'Capacity' },
  { value: 'notices', title: 'Notices' },
];

const CHEST_TITLES: Readonly<Record<OpenChest['kind'], string>> = {
  credits: 'Credit chest',
  furniture: 'Furniture chest',
};

const NO_PROPERTIES: ReadonlyMap<string, string> = new Map();

const CHEST_RULES: WindowRules = {
  size: [460, 463],
  margins: [33, 0, 0],
  resize: { width: [415, 595], height: [390, 730] },
  isKeptInside: true,
};

export const ChestPanel = (props: ChestPanelProps) => {
  const { commands, player, room, wired } = props.controls;
  const [page, setPage] = createSignal<Page>('contents');
  const furniture = followSource(room, ({ floorFurniture }) => floorFurniture.get(props.chest.furnitureId));
  const ownsRoom = followSource(room, isRoomOwner);
  const canChangeWired = followSource(wired, (source) => source.canChange);
  const settings = createMemo(() => readChestSettings(furniture()?.properties ?? NO_PROPERTIES));
  const rights = createMemo(() =>
    findChestRights(settings(), {
      isChestOwner: furniture()?.ownerId === player.details?.id,
      isRoomOwner: ownsRoom(),
      canChangeWired: canChangeWired(),
    }),
  );
  const canReadWired = followSource(wired, (source) => source.canRead);
  const pages = () => [
    CONTENTS_PAGE,
    ...(rights().canManage ? OWNER_PAGES : []),
    ...(canReadWired() ? [LOG_PAGE] : []),
  ];
  return (
    <Panel title={settings().name || CHEST_TITLES[props.chest.kind]} rules={CHEST_RULES} onClose={commands.close}>
      <div class={styles['chest']}>
        <Show when={pages().length > 1}>
          <TabBar tabs={pages()} chosen={page()} onChoose={setPage} />
        </Show>
        <Switch>
          <Match when={page() === 'contents'}>
            <ChestContents {...props} settings={settings()} rights={rights()} />
          </Match>
          <Match when={page() === 'log'}>
            <TransactionLog controls={props.controls} chestId={props.chest.furnitureId} />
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
