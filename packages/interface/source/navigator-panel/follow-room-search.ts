import type { FoundRooms, RoomSearch } from '@volt/world';
import { type Accessor, createSignal } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { NavigatorControls } from '../navigator-controls.ts';

export interface RunningSearch {
  readonly foundRooms: Accessor<FoundRooms | undefined>;
  readonly isBusy: Accessor<boolean>;
  readonly start: (wanted: RoomSearch) => void;
}

export const followRoomSearch = ({
  browsing: { search },
  navigator,
  searchRooms,
}: NavigatorControls): RunningSearch => {
  const foundRooms = followSource(navigator, (source) => source.foundRooms);
  const [replacedRooms, setReplacedRooms] = createSignal<FoundRooms>();
  const isBusy = (): boolean => foundRooms() === replacedRooms() || foundRooms()?.category !== search().category;
  const start = (wanted: RoomSearch): void => {
    setReplacedRooms(navigator.foundRooms);
    searchRooms(wanted);
  };
  return { foundRooms, isBusy, start };
};
