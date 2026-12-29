import type { PlayerProfile } from '@volt/world';
import { For, Show } from 'solid-js';
import type { GroupControls } from '../group-controls.ts';
import { GroupLink } from '../group-link/group-link.tsx';
import styles from './profile-panel.module.css';

interface ProfileGroupsProps {
  readonly groups: PlayerProfile['groups'];
  readonly controls: GroupControls;
}

export const ProfileGroups = (props: ProfileGroupsProps) => (
  <Show when={props.groups.length > 0}>
    <h3 class={styles['heading']}>Groups</h3>
    <ul class={styles['groups']}>
      <For each={props.groups}>
        {(group) => (
          <li>
            <GroupLink group={group} note={group.isFavourite ? 'Favourite group' : ''} controls={props.controls} />
          </li>
        )}
      </For>
    </ul>
  </Show>
);
