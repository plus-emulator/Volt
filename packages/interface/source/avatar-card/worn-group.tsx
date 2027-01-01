import type { Avatar } from '@volt/world';
import { createSignal, Show } from 'solid-js';
import { BadgeNote } from '../badge-row/badge-note.tsx';
import { GroupBadgeButton } from '../group-badge-button/group-badge-button.tsx';
import type { GroupControls } from '../group-controls.ts';
import styles from './avatar-card.module.css';

interface WornGroupProps {
  readonly avatar: Avatar;
  readonly controls: GroupControls;
}

export const WornGroup = (props: WornGroupProps) => {
  const [isDescribed, setDescribed] = createSignal(false);
  return (
    <span class={styles['group']} onPointerEnter={() => setDescribed(true)} onPointerLeave={() => setDescribed(false)}>
      <Show when={props.avatar.groupName}>
        {(name) => (
          <>
            <GroupBadgeButton groupId={props.avatar.groupId} label={name()} controls={props.controls} />
            <Show when={isDescribed()}>
              <BadgeNote>
                <strong class={styles['groupName']}>{name()}</strong>
              </BadgeNote>
            </Show>
          </>
        )}
      </Show>
    </span>
  );
};
