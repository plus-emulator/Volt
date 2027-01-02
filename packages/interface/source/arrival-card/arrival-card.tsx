import type { RoomVisit } from '@volt/world';
import { For, Show } from 'solid-js';
import type { NavigatorControls } from '../navigator-controls.ts';
import squeezedStyles from '../squeezed-text/squeezed-text.module.css';
import touchStyles from '../touch-area/touch-area.module.css';
import styles from './arrival-card.module.css';
import { followArrivalFold } from './follow-arrival-fold.ts';

const SHOWN_TAG_LENGTH = 16;
const SHOWN_TAGS = 2;

const shortenTag = (tag: string): string =>
  tag.length > SHOWN_TAG_LENGTH ? `${tag.slice(0, SHOWN_TAG_LENGTH)}...` : tag;

interface ArrivalCardProps {
  readonly controls: NavigatorControls;
  readonly visit: RoomVisit;
}

export const ArrivalCard = (props: ArrivalCardProps) => {
  const { fold, hover, isOpen } = followArrivalFold(() => (props.visit.details ? props.visit.roomId : undefined));
  return (
    <Show when={props.visit.details}>
      {(room) => (
        <aside
          class={styles['card']}
          data-part="small-panel"
          aria-label={room().name}
          data-open={isOpen() ? '' : undefined}
          onPointerEnter={() => hover(true)}
          onPointerLeave={() => hover(false)}
        >
          <button class={styles['summary']} type="button" onClick={fold}>
            <span class={[squeezedStyles['squeezed'], styles['name']]}>{room().name}</span>
            <span class={styles['owner']}>{room().ownerName}</span>
          </button>
          <ul class={styles['tags']}>
            <For each={room().tags.slice(0, SHOWN_TAGS)}>
              {(tag) => (
                <li>
                  <button
                    class={[touchStyles['wide'], styles['tag']]}
                    type="button"
                    onClick={() => {
                      fold();
                      props.controls.browsing.browse(`tag:${tag}`);
                    }}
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
