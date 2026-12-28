import { createEffect, createSignal, For, onCleanup, Show } from 'solid-js';
import type { NavigatorControls } from '../navigator-controls.ts';
import { Panel } from '../panel/panel.tsx';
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

interface NavigatorPanelProps {
  readonly controls: NavigatorControls;
  readonly onClose: () => void;
}

export const NavigatorPanel = (props: NavigatorPanelProps) => {
  const { enterRoom, navigator, searchRooms } = props.controls;
  const [category, setCategory] = createSignal(POPULAR_CATEGORY);
  const [query, setQuery] = createSignal('');
  const [foundRooms, setFoundRooms] = createSignal(navigator.foundRooms);
  const findShownRooms = () => (foundRooms()?.category === category() ? foundRooms() : undefined);

  onCleanup(navigator.subscribe(() => setFoundRooms(navigator.foundRooms)));
  createEffect(
    () => ({ category: category(), query: query() }),
    (search) => {
      const timer = setTimeout(() => searchRooms(search), search.query === '' ? 0 : TYPING_PAUSE_MILLISECONDS);
      return () => clearTimeout(timer);
    },
  );

  return (
    <Panel title="Rooms" onClose={props.onClose}>
      <div class={styles['navigator']}>
        <div class={styles['categories']}>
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
      </div>
    </Panel>
  );
};
