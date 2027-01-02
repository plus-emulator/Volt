import type { OpenedFurniture } from '@volt/interface';
import type { HotelSession } from '@volt/session';
import { type FurnitureContents, hasLostFurniture, type Room } from '@volt/world';
import { type Accessor, createSignal } from 'solid-js';

interface PanelSources {
  readonly contents: FurnitureContents;
  readonly room: Room;
  readonly session: HotelSession;
}

export interface FurniturePanel {
  readonly opened: Accessor<OpenedFurniture | undefined>;
  readonly open: (furniture: OpenedFurniture) => void;
  readonly close: () => void;
}

export const createFurniturePanel = ({ contents, room, session }: PanelSources): FurniturePanel => {
  const [opened, setOpened] = createSignal<OpenedFurniture>();
  const open = (furniture: OpenedFurniture | undefined): void => {
    if (contents.shown) session.panelCommands.contents.close();
    setOpened(furniture);
  };
  room.subscribe((change) => {
    if (change.kind !== 'furniture' && change.kind !== 'cleared') return;
    setOpened((current) => (hasLostFurniture(room, change, current?.furnitureId) ? undefined : current));
  });
  contents.subscribe(() => {
    if (contents.shown) setOpened(undefined);
  });
  return { opened, open, close: () => open(undefined) };
};
