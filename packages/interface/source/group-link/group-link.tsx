import type { RoomGroup } from '@volt/world';
import { Show } from 'solid-js';
import { GroupBadgeImage } from '../group-badge-image/group-badge-image.tsx';
import type { GroupControls } from '../group-controls.ts';
import styles from './group-link.module.css';

interface GroupLinkProps {
  readonly group: Pick<RoomGroup, 'id' | 'name'> & { readonly badge?: string | undefined };
  readonly note?: string;
  readonly controls: GroupControls;
}

export const GroupLink = (props: GroupLinkProps) => (
  <button
    class={styles['link']}
    type="button"
    aria-label={`Group ${props.group.name}`}
    onClick={() => props.controls.commands.open(props.group.id)}
  >
    <Show when={props.group.badge}>
      {(badge) => <GroupBadgeImage code={badge()} loadBadgeImage={props.controls.loadBadgeImage} />}
    </Show>
    <span class={styles['words']}>
      <b class={styles['name']}>{props.group.name}</b>
      <Show when={props.note}>
        <span class={styles['note']}>{props.note}</span>
      </Show>
    </span>
  </button>
);
