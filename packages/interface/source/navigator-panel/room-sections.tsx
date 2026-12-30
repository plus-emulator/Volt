import type { FoundRooms, RoomSection } from '@volt/world';
import { For, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { NavigatorControls } from '../navigator-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { createCardSpot } from './create-card-spot.ts';
import { nameSection } from './name-section.ts';
import { OpenRoomCard } from './open-room-card.tsx';
import styles from './room-sections.module.css';
import { SectionButtons } from './section-buttons.tsx';
import { SectionRooms } from './section-rooms.tsx';

const hasEvents = (category: string): boolean =>
  category === 'roomads_view' || category === 'new_ads' || category.startsWith('eventcategory__');

interface RoomSectionsProps {
  readonly found: FoundRooms;
  readonly controls: NavigatorControls;
}

export const RoomSections = (props: RoomSectionsProps) => {
  const { choices, navigator } = props.controls;
  const readText = useWindowTexts();
  const cardSpot = createCardSpot();
  const foldedSections = followSource(navigator, (source) => source.foldedSections);
  const isFolded = ({ code }: RoomSection): boolean => foldedSections().has(code);
  const isEmpty = () => props.found.sections.every(({ rooms }) => rooms.length === 0);
  const hasNoMatch = () => isEmpty() && (props.found.query !== '' || props.found.sections.length === 0);
  return (
    <>
      <For each={props.found.sections} keyed={({ code }) => code}>
        {(section) => (
          <div class={styles['section']}>
            <details
              open={!isFolded(section())}
              onToggle={({ currentTarget: { open } }) => {
                if (open === isFolded(section())) choices.foldSection(section().code, !open);
              }}
            >
              <summary class={styles['title']}>{section().title || nameSection(readText, section().code)}</summary>
              <Show when={!isFolded(section())}>
                <SectionRooms
                  section={section()}
                  hasEventNames={hasEvents(props.found.category)}
                  controls={props.controls}
                  cardSpot={cardSpot}
                />
              </Show>
            </details>
            <SectionButtons section={section()} isFolded={isFolded(section())} controls={props.controls} />
          </div>
        )}
      </For>
      <OpenRoomCard spot={cardSpot} found={props.found} controls={props.controls} />
      <Show when={hasNoMatch()}>
        <p class={styles['notice']}>{readText('navigator.search.returned.no.results')}</p>
      </Show>
    </>
  );
};
