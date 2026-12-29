import type { FoundRooms, RoomListing, RoomSection } from '@volt/world';
import { For, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { NavigatorControls } from '../navigator-controls.ts';
import { TargetButtons } from '../target-buttons/target-buttons.tsx';
import { nameSection } from './name-section.ts';
import { RoomRow } from './room-row.tsx';
import styles from './room-sections.module.css';
import { SectionButtons } from './section-buttons.tsx';

interface RoomSectionsProps {
  readonly found: FoundRooms;
  readonly controls: NavigatorControls;
}

export const RoomSections = (props: RoomSectionsProps) => {
  const { choices, navigator } = props.controls;
  const hasButtons = followSource(props.controls.buttons, ({ entries }) => entries.length > 0);
  const foldedSections = followSource(navigator, (source) => source.foldedSections);
  const isFolded = ({ code }: RoomSection): boolean => foldedSections().has(code);
  const isEmpty = () => props.found.sections.every(({ rooms }) => rooms.length === 0);
  const hasNoMatch = () => isEmpty() && (props.found.query !== '' || props.found.sections.length === 0);
  const nameRoom = ({ event, name }: RoomListing): string =>
    (props.found.category === 'roomads_view' && event?.name) || name;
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
              <summary class={styles['title']}>{section().title || nameSection(section().code)}</summary>
              <Show when={!isFolded(section())}>
                <ul class={styles['rooms']} data-tiles={section().hasPictures ? '' : undefined}>
                  <For each={section().rooms} keyed={({ id }) => id}>
                    {(listing) => (
                      <li class={styles['room']}>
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
            <SectionButtons section={section()} isFolded={isFolded(section())} controls={props.controls} />
          </div>
        )}
      </For>
      <Show when={hasNoMatch()}>
        <p class={styles['notice']}>No rooms found</p>
      </Show>
    </>
  );
};
