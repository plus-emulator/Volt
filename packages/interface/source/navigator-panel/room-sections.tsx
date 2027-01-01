import type { FoundRooms } from '@volt/world';
import { For, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { NavigatorControls } from '../navigator-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { createCardSpot } from './create-card-spot.ts';
import { nameSection } from '../name-section.ts';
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
  return (
    <>
      <For each={props.found.sections} keyed={({ code }) => code}>
        {(section) => {
          const isFolded = followSource(navigator, (source) => source.isFolded(section().code));
          return (
            <div class={styles['section']} data-extent={section().extent}>
              <details
                open={!isFolded()}
                onToggle={({ currentTarget: { open } }) => {
                  if (open === isFolded()) choices.foldSection(section().code, !open);
                }}
              >
                <summary
                  class={styles['title']}
                  title={readText(`navigator.tooltip.category.${isFolded() ? 'expand' : 'collapse'}`)}
                >
                  {section().title || nameSection(readText, section().code)}
                </summary>
                <Show when={!isFolded()}>
                  <SectionRooms
                    section={section()}
                    hasEventNames={hasEvents(props.found.category)}
                    controls={props.controls}
                    cardSpot={cardSpot}
                  />
                </Show>
              </details>
              <SectionButtons section={section()} isFolded={isFolded()} controls={props.controls} />
            </div>
          );
        }}
      </For>
      <OpenRoomCard spot={cardSpot} found={props.found} controls={props.controls} />
      <Show when={props.found.sections.length === 0}>
        <p class={styles['notice']}>{readText('navigator.search.returned.no.results')}</p>
      </Show>
    </>
  );
};
