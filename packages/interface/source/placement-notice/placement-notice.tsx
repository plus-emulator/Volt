import type { PlacementRefusal, Room } from '@volt/world';
import { createSignal, onCleanup, Show } from 'solid-js';
import styles from './placement-notice.module.css';

interface PlacementNoticeProps {
  readonly room: Room;
}

interface Notice {
  readonly message: string;
}

const MESSAGES: Readonly<Record<PlacementRefusal, string>> = {
  blocked: 'You cannot place that here.',
  forbidden: 'You need rights in this room to place furniture.',
  limited: 'This room already has the most it can hold of that furniture.',
};

export const PlacementNotice = (props: PlacementNoticeProps) => {
  const [notice, setNotice] = createSignal<Notice | undefined>();
  const stopFollowing = props.room.subscribe((change) => {
    if (change.kind === 'placementRefused') setNotice({ message: MESSAGES[change.reason] });
  });
  onCleanup(stopFollowing);
  return (
    <output class={styles['area']}>
      <Show when={notice()} keyed>
        {(shown) => (
          <span class={styles['notice']} onAnimationEnd={() => setNotice(undefined)}>
            {shown.message}
          </span>
        )}
      </Show>
    </output>
  );
};
