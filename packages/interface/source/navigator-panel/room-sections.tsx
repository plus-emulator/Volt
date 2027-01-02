import type { FoundRooms } from '@volt/world';
import { type Accessor, createMemo, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { hasSameItems } from '../has-same-items.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { VirtualList } from '../virtual-list/virtual-list.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { createCardSpot } from './create-card-spot.ts';
import { listRoomLines, measureRoomLine, type RoomLine } from './list-room-lines.ts';
import { OpenRoomCard } from './open-room-card.tsx';
import styles from './room-sections.module.css';
import { SectionHeading } from './section-heading.tsx';
import { SectionRooms } from './section-rooms.tsx';

const OFFICIAL_CATEGORY = 'official_view';

const hasEvents = (category: string): boolean =>
  category === 'roomads_view' || category === 'new_ads' || category.startsWith('eventcategory__');

interface RoomSectionsProps {
  readonly found: FoundRooms;
  readonly tileCount: number;
  readonly controls: Pick<
    HotelControls,
    'campaigns' | 'contributions' | 'groups' | 'locateImage' | 'navigator' | 'player' | 'profile'
  >;
}

const followRoomLines = (props: RoomSectionsProps): Accessor<readonly RoomLine[]> => {
  const listFoldedCodes = followSource(props.controls.navigator.navigator, (navigator) =>
    props.found.sections.map(({ code }) => code).filter((code) => navigator.isFolded(code)),
  );
  const foldedCodes = createMemo(listFoldedCodes, { equals: hasSameItems });
  const canSeePictures = followSource(props.controls.player, (player) => player.canUseCamera);
  const shownSections = createMemo(() =>
    canSeePictures() || props.found.category === OFFICIAL_CATEGORY
      ? props.found.sections
      : props.found.sections.map((section) => ({ ...section, hasPictures: false })),
  );
  return createMemo(() => listRoomLines(shownSections(), foldedCodes(), props.tileCount));
};

export const RoomSections = (props: RoomSectionsProps) => {
  const readText = useWindowTexts();
  const cardSpot = createCardSpot();
  const lines = followRoomLines(props);
  const measureLine = (position: number): number => {
    const line = lines()[position];
    return line ? measureRoomLine(line) : 0;
  };
  return (
    <>
      <Show
        when={lines().length > 0}
        fallback={
          <div>
            <p class={styles['notice']}>{readText('navigator.search.returned.no.results')}</p>
          </div>
        }
      >
        <VirtualList count={lines().length} likelyRowHeight={measureLine} keyOf={(position) => lines()[position]?.key}>
          {(position) => (
            <Show when={lines()[position]}>
              {(line) => (
                <Show when={line().rooms} fallback={<SectionHeading roomLine={line()} controls={props.controls} />}>
                  {(rooms) => (
                    <SectionRooms
                      roomLine={line()}
                      rooms={rooms()}
                      hasEventNames={hasEvents(props.found.category)}
                      controls={props.controls}
                      cardSpot={cardSpot}
                    />
                  )}
                </Show>
              )}
            </Show>
          )}
        </VirtualList>
      </Show>
      <OpenRoomCard spot={cardSpot} found={props.found} controls={props.controls} />
    </>
  );
};
