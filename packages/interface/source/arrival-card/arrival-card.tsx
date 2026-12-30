import type { RoomVisit } from '@volt/world';
import { For, Show } from 'solid-js';
import type { NavigatorControls } from '../navigator-controls.ts';
import styles from './arrival-card.module.css';
import { followArrivalFold } from './follow-arrival-fold.ts';

const LONGEST_TAG = 16;
const SHOWN_TAGS = 2;

const shortenTag = (tag: string): string => (tag.length > LONGEST_TAG ? `${tag.slice(0, LONGEST_TAG)}...` : tag);

export interface ArrivalCardProps {
  readonly navigation: NavigatorControls;
  readonly visit: RoomVisit;
}

export const ArrivalCard = (props: ArrivalCardProps) => {
  const { fold, hover, isOpen } = followArrivalFold(() => (props.visit.details ? props.visit.roomId : undefined));
  return (
    <Show when={props.visit.details}>
      {(room) => (
        <aside class={styles['card']} aria-label={room().name} data-open={isOpen() ? '' : undefined}>
          <button
            class={styles['summary']}
            type="button"
            onClick={fold}
            onPointerEnter={() => hover(true)}
            onPointerLeave={() => hover(false)}
          >
            <span class={styles['name']}>{room().name}</span>
            <span class={styles['owner']}>{room().ownerName}</span>
          </button>
          <ul class={styles['tags']}>
            <For each={room().tags.slice(0, SHOWN_TAGS)}>
              {(tag) => (
                <li>
                  <button
                    class={styles['tag']}
                    type="button"
                    onClick={() => {
                      fold();
                      props.navigation.browseRooms(`tag:${tag}`);
                    }}
                    onPointerEnter={() => hover(true)}
                    onPointerLeave={() => hover(false)}
                  >
                    #{shortenTag(tag)}
                  </button>
                </li>
              )}
            </For>
          </ul>
        </aside>
      )}
    </Show>
  );
};
