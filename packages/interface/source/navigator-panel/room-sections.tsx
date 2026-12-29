import type { RoomSection } from '@volt/world';
import { For } from 'solid-js';
import { RoomRow } from './room-row.tsx';
import styles from './room-sections.module.css';

interface RoomSectionsProps {
  readonly sections: readonly RoomSection[];
  readonly onEnterRoom: (roomId: number) => void;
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
  const findFilledSections = () => props.sections.filter(({ rooms }) => rooms.length > 0);
  return (
    <For each={findFilledSections()} fallback={<p>No rooms found.</p>}>
      {(section) => (
        <details class={styles['section']} open>
          <summary class={styles['title']}>{section.title || TITLES_BY_CODE[section.code] || 'Rooms'}</summary>
          <ul class={styles['rooms']}>
            <For each={section.rooms}>
              {(listing) => (
                <li>
                  <RoomRow
                    listing={listing}
                    hasPicture={section.hasPictures}
                    onEnter={() => props.onEnterRoom(listing.id)}
                  />
                </li>
              )}
            </For>
          </ul>
        </details>
      )}
    </For>
  );
};
