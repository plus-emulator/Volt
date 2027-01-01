import { findChestRights, isRoomOwner, type OpenChest, readChestSettings } from '@volt/world';
import { createMemo, createSignal, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { ChestContents } from './chest-contents.tsx';
import { ChestFooter } from './chest-footer.tsx';
import { ChestHeader } from './chest-header.tsx';
import styles from './chest-panel.module.css';
import { type ChestWindow, OpenChestWindow } from './open-chest-window.tsx';

interface ChestPanelProps {
  readonly controls: Pick<
    HotelControls,
    | 'building'
    | 'contents'
    | 'links'
    | 'locateImage'
    | 'player'
    | 'profile'
    | 'purse'
    | 'room'
    | 'wired'
    | 'wiredChests'
  >;
  readonly chest: OpenChest;
}

const TITLES: Readonly<Record<OpenChest['kind'], WindowTextKey>> = {
  credits: 'wiredchests.coin_chest',
  furniture: 'wiredchests.furni_chest',
};
const NO_PROPERTIES: ReadonlyMap<string, string> = new Map();
const FOOTER_HEIGHTS = { wired: 123, plain: 78, visitor: 44 } as const;
const HEAD_HEIGHT = 86;
const CONTENTS = { credits: { width: 415, height: 263 }, furniture: { width: 460, height: 264 } } as const;
const LEAST_HEIGHT = 390;

const describeWindow = (kind: OpenChest['kind'], footer: keyof typeof FOOTER_HEIGHTS): WindowRules => {
  const { height, width } = CONTENTS[kind];
  return {
    size: [width, Math.max(LEAST_HEIGHT, HEAD_HEIGHT + height + FOOTER_HEIGHTS[footer])],
    margins: [33, 0, 0],
    isKeptInside: true,
    ...(kind === 'furniture' ? { resize: { width: [415, 595], height: [LEAST_HEIGHT, 730] } } : {}),
  };
};

export const ChestPanel = (props: ChestPanelProps) => {
  const { player, room } = props.controls;
  const { wired } = props.controls.wired;
  const { commands } = props.controls.wiredChests;
  loadPanelArt('inventory', 'wired-chest');
  const readText = useWindowTexts();
  const [openWindow, setOpenWindow] = createSignal<ChestWindow>();
  const furniture = followSource(room, ({ floorFurniture }) => floorFurniture.get(props.chest.furnitureId));
  const ownsRoom = followSource(room, isRoomOwner);
  const canChangeWired = followSource(wired, (source) => source.canChange);
  const canReadWired = followSource(wired, (source) => source.canRead);
  const settings = createMemo(() => readChestSettings(furniture()?.properties ?? NO_PROPERTIES));
  const rights = createMemo(() =>
    findChestRights(settings(), {
      isChestOwner: furniture()?.ownerId === player.details?.id,
      isRoomOwner: ownsRoom(),
      canChangeWired: canChangeWired(),
    }),
  );
  const canInspect = () => rights().canManage || canReadWired();
  const footer = () => (canInspect() ? (settings().isWired ? 'wired' : 'plain') : 'visitor');
  const rules = createMemo(() => describeWindow(props.chest.kind, footer()));
  const page = () => ({ ...props, settings: settings(), rights: rights(), canInspect: canInspect() });
  const typeName = () => readText(TITLES[props.chest.kind]);
  return (
    <>
      <Panel title={settings().name || typeName()} rules={rules()} onClose={commands.close}>
        <div class={styles['chest']}>
          <ChestHeader {...page()} onOpen={setOpenWindow} />
          <ChestContents {...page()} />
          <ChestFooter {...page()} onOpen={setOpenWindow} />
        </div>
      </Panel>
      <Show when={openWindow()} keyed>
        {(name) => (
          <OpenChestWindow {...page()} name={name} typeName={typeName()} onClose={() => setOpenWindow(undefined)} />
        )}
      </Show>
    </>
  );
};
