import type { RoomSection } from '@volt/world';
import { For } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { NavigatorControls } from '../navigator-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { RoomRow } from './room-row.tsx';
import styles from './room-sections.module.css';

interface RoomSectionsProps {
  readonly sections: readonly RoomSection[];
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
  const { choices, enterRoom, navigator } = props.controls;
  const foldedSections = followSource(navigator, (source) => source.foldedSections);
  const isFolded = ({ code }: RoomSection): boolean => foldedSections().has(code);
  const findFilledSections = () => props.sections.filter(({ rooms }) => rooms.length > 0);
  return (
    <For each={findFilledSections()} fallback={<p>No rooms found.</p>}>
      {(section) => (
        <details
          class={styles['section']}
          open={!isFolded(section)}
          onToggle={({ currentTarget: { open } }) => {
            if (open === isFolded(section)) choices.foldSection(section.code, !open);
          }}
        >
          <summary class={styles['title']}>{section.title || TITLES_BY_CODE[section.code] || 'Rooms'}</summary>
          <div class={styles['view']}>
            <PushButton onPress={() => choices.showPictures(section.code, !section.hasPictures)}>
              {section.hasPictures ? 'Show list' : 'Show pictures'}
            </PushButton>
          </div>
          <ul class={styles['rooms']}>
            <For each={section.rooms}>
              {(listing) => (
                <li>
                  <RoomRow listing={listing} hasPicture={section.hasPictures} onEnter={() => enterRoom(listing.id)} />
                </li>
              )}
            </For>
          </ul>
        </details>
      )}
    </For>
  );
};
