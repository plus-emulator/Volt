import type { GroupListName } from '@volt/world';
import { For, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { CountBadge } from '../count-badge/count-badge.tsx';
import { followSource } from '../follow-source.ts';
import type { GroupControls } from '../group-controls.ts';
import { GROUP_LISTS } from './group-lists.ts';
import styles from './group-navigation.module.css';

interface GroupNavigationProps {
  readonly chosen: GroupListName;
  readonly controls: GroupControls;
  readonly onChoose: (list: GroupListName) => void;
}

const SECTIONS = [
  { title: 'Discover', names: ['popular', 'newest'] },
  { title: 'Your groups', names: ['joined', 'owned', 'administered', 'invitations'] },
] as const;

export const GroupNavigation = (props: GroupNavigationProps) => {
  const invitationCount = followSource(props.controls.groups, (groups) => groups.invitationCount);
  const unreadForumCount = followSource(props.controls.forums.forums, (forums) => forums.unreadCount);
  return (
    <nav class={styles['navigation']} aria-label="Group lists">
      <For each={SECTIONS}>
        {({ names, title }) => (
          <section class={styles['section']}>
            <h3 class={styles['title']}>{title}</h3>
            <For each={names}>
              {(name) => (
                <button
                  class={styles['choice']}
                  type="button"
                  aria-pressed={props.chosen === name ? 'true' : 'false'}
                  onClick={() => props.onChoose(name)}
                >
                  <ArtIcon name={`group-list-${name}`} title="" />
                  {GROUP_LISTS[name].title}
                  <Show when={name === 'invitations'}>
                    <CountBadge count={invitationCount()} label="invitations" />
                  </Show>
                </button>
              )}
            </For>
          </section>
        )}
      </For>
      <section class={styles['section']}>
        <button class={styles['choice']} type="button" onClick={() => props.controls.forums.commands.browse()}>
          <ArtIcon name="group-list-forums" title="" />
          Forums
          <CountBadge count={unreadForumCount()} label="unread forums" />
        </button>
        <button class={styles['choice']} type="button" onClick={() => props.controls.commands.prepareFounding()}>
          <ArtIcon name="group-list-founding" title="" />
          Create a group
        </button>
      </section>
    </nav>
  );
};
