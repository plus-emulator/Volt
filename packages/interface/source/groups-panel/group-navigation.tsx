import type { GroupListName } from '@volt/world';
import { For, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { followSource } from '../follow-source.ts';
import type { GroupControls } from '../group-controls.ts';
import type { GroupWord } from '../group-words/group-words.ts';
import { GROUP_LISTS } from './group-lists.ts';
import styles from './group-navigation.module.css';

interface GroupNavigationProps {
  readonly chosen: GroupListName;
  readonly controls: GroupControls;
  readonly word: GroupWord;
  readonly onChoose: (list: GroupListName) => void;
}

const SECTIONS = [
  { key: 'discover', title: 'Discover', names: ['popular', 'newest'] },
  { key: 'yours', title: 'Your groups', names: ['joined', 'owned', 'administered', 'invitations'] },
] as const;

export const GroupNavigation = (props: GroupNavigationProps) => {
  const invitationCount = followSource(props.controls.groups, (groups) => groups.invitationCount);
  return (
    <nav class={styles['navigation']} aria-label="Group lists">
      <For each={SECTIONS}>
        {({ key, names, title }) => (
          <section class={styles['section']}>
            <h3 class={styles['title']}>{props.word(`groups.navigation.${key}`, title)}</h3>
            <For each={names}>
              {(name) => (
                <button
                  class={styles['choice']}
                  type="button"
                  aria-pressed={props.chosen === name ? 'true' : 'false'}
                  onClick={() => props.onChoose(name)}
                >
                  <ArtIcon name={`group-list-${name}`} title="" />
                  <span class={styles['label']}>
                    {props.word(`groups.list.${GROUP_LISTS[name].number}`, GROUP_LISTS[name].title)}
                  </span>
                  <Show when={name === 'invitations' && invitationCount() > 0}>
                    <span class={styles['count']}>{invitationCount()}</span>
                  </Show>
                </button>
              )}
            </For>
          </section>
        )}
      </For>
      <button class={styles['choice']} type="button" onClick={() => props.controls.commands.prepareFounding()}>
        <ArtIcon name="group-list-founding" title="" />
        <span class={styles['label']}>{props.word('groups.create', 'Create a group')}</span>
      </button>
    </nav>
  );
};
