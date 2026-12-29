import { createEffect, createSignal, For, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { NavigatorControls } from '../navigator-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { TextField } from '../text-field/text-field.tsx';
import styles from './navigator-panel.module.css';
import { RoomSections } from './room-sections.tsx';

const TYPING_PAUSE_MILLISECONDS = 250;
const POPULAR_CATEGORY = 'hotel_view';
const CATEGORIES = [
  { code: 'official_view', title: 'Public' },
  { code: POPULAR_CATEGORY, title: 'All rooms' },
  { code: 'roomads_view', title: 'Events' },
  { code: 'myworld_view', title: 'My world' },
];

interface RoomBrowserProps {
  readonly controls: NavigatorControls;
  readonly onCreate: () => void;
}

export const RoomBrowser = (props: RoomBrowserProps) => {
  const { enterRoom, navigator, searchRooms } = props.controls;
  const [category, setCategory] = createSignal(POPULAR_CATEGORY);
  const [query, setQuery] = createSignal('');
  const foundRooms = followSource(navigator, (source) => source.foundRooms);
  const homeRoomId = followSource(navigator, (source) => source.homeRoomId);
  const findShownRooms = () => (foundRooms()?.category === category() ? foundRooms() : undefined);

  createEffect(
    () => ({ category: category(), query: query() }),
    (search) => {
      const timer = setTimeout(() => searchRooms(search), search.query === '' ? 0 : TYPING_PAUSE_MILLISECONDS);
      return () => clearTimeout(timer);
    },
  );

  return (
    <div class={styles['navigator']}>
      <div class={styles['buttons']}>
        <For each={CATEGORIES}>
          {({ code, title }) => (
            <PushButton isPressed={category() === code} onPress={() => setCategory(code)}>
              {title}
            </PushButton>
          )}
        </For>
      </div>
      <TextField type="search" label="Search rooms" onInput={setQuery} />
      <div class={styles['results']}>
        <Show when={findShownRooms()} fallback={<p>Loading rooms…</p>}>
          {(shownRooms) => <RoomSections sections={shownRooms().sections} onEnterRoom={enterRoom} />}
        </Show>
      </div>
      <div class={styles['buttons']}>
        <PushButton onPress={props.onCreate}>Create a room</PushButton>
        <Show when={homeRoomId() > 0}>
          <PushButton onPress={() => enterRoom(homeRoomId())}>Go home</PushButton>
        </Show>
      </div>
    </div>
  );
};
