import type { RoomListing, RoomSection } from '@volt/world';
import { For, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { NavigatorControls } from '../navigator-controls.ts';
import { TargetButtons } from '../target-buttons/target-buttons.tsx';
import { RoomRow } from './room-row.tsx';
import styles from './room-sections.module.css';
import { SectionButtons } from './section-buttons.tsx';

interface RoomSectionsProps {
  readonly sections: readonly RoomSection[];
  readonly hasEventNames: boolean;
  readonly controls: NavigatorControls;
}

const TITLES_BY_CODE: Readonly<Record<string, string>> = {
  'official-root': 'Public rooms',
  my: 'My rooms',
  favorites: 'My favourite rooms',
  my_groups: 'My group rooms',
  history: 'Rooms I visited',
  history_freq: 'Rooms I visit often',
  query: 'Search results',
};

export const RoomSections = (props: RoomSectionsProps) => {
  const { choices, navigator } = props.controls;
  const hasButtons = followSource(props.controls.buttons, ({ entries }) => entries.length > 0);
  const foldedSections = followSource(navigator, (source) => source.foldedSections);
  const isFolded = ({ code }: RoomSection): boolean => foldedSections().has(code);
  const findFilledSections = () => props.sections.filter(({ rooms }) => rooms.length > 0);
  const nameRoom = ({ event, name }: RoomListing): string => (props.hasEventNames && event?.name) || name;
  return (
    <For each={findFilledSections()} keyed={({ code }) => code} fallback={<p>No rooms found.</p>}>
      {(section) => (
        <details
          class={styles['section']}
          open={!isFolded(section())}
          onToggle={({ currentTarget: { open } }) => {
            if (open === isFolded(section())) choices.foldSection(section().code, !open);
          }}
        >
          <summary class={styles['title']}>{section().title || TITLES_BY_CODE[section().code] || 'Rooms'}</summary>
          <SectionButtons section={section()} controls={props.controls} />
          <Show when={!isFolded(section())}>
            <ul class={styles['rooms']}>
              <For each={section().rooms} keyed={({ id }) => id}>
                {(listing) => (
                  <li>
                    <RoomRow
                      listing={listing()}
                      title={nameRoom(listing())}
                      hasPicture={section().hasPictures}
                      controls={props.controls}
                    />
                    <Show when={hasButtons()}>
                      <TargetButtons buttons={props.controls.buttons} target={listing()} />
                    </Show>
                  </li>
                )}
              </For>
            </ul>
          </Show>
        </details>
      )}
    </For>
  );
};
