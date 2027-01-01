import type { FoundRooms } from '@volt/world';
import { For, Show } from 'solid-js';
import type { NavigatorControls } from '../navigator-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { createCardSpot } from './create-card-spot.ts';
import { FoldingSection } from './folding-section.tsx';
import { OpenRoomCard } from './open-room-card.tsx';
import styles from './room-sections.module.css';

interface RoomSectionsProps {
  readonly found: FoundRooms;
  readonly controls: NavigatorControls;
}

export const RoomSections = (props: RoomSectionsProps) => {
  const readText = useWindowTexts();
  const cardSpot = createCardSpot();
  return (
    <>
      <For each={props.found.sections} keyed={({ code }) => code}>
        {(section) => (
          <FoldingSection
            section={section()}
            category={props.found.category}
            controls={props.controls}
            cardSpot={cardSpot}
          />
        )}
      </For>
      <OpenRoomCard spot={cardSpot} found={props.found} controls={props.controls} />
      <Show when={props.found.sections.length === 0}>
        <p class={styles['notice']}>{readText('navigator.search.returned.no.results')}</p>
      </Show>
    </>
  );
};
