import type { GroupListName } from '@volt/world';
import { For, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { followSource } from '../follow-source.ts';
import type { GroupControls } from '../group-controls.ts';
import type { TextReader } from '../window-texts.tsx';
import { GROUP_LISTS } from './group-lists.ts';
import etchedStyles from '../etched-box/etched-box.module.css';
import styles from './group-navigation.module.css';

interface GroupNavigationProps {
  readonly chosen: GroupListName;
  readonly controls: GroupControls;
  readonly word: TextReader;
  readonly onChoose: (list: GroupListName) => void;
}

const SECTIONS = [
  { key: 'discover', names: ['popular', 'newest'] },
  { key: 'yours', names: ['joined', 'owned', 'administered', 'invitations'] },
] as const;

export const GroupNavigation = (props: GroupNavigationProps) => {
  const invitationCount = followSource(props.controls.groups, (groups) => groups.invitationCount);
  return (
    <nav class={[etchedStyles['box'], styles['navigation']]} aria-label="Group lists">
      <For each={SECTIONS}>
        {({ key, names }) => (
          <section class={styles['section']}>
            <h3 class={styles['title']}>{props.word(`groups.navigation.${key}`)}</h3>
            <For each={names}>
              {(name) => (
                <button
                  class={[etchedStyles['box'], styles['choice']]}
                  type="button"
                  aria-pressed={props.chosen === name ? 'true' : 'false'}
                  onClick={() => props.onChoose(name)}
                >
                  <ArtIcon name={`group-list-${name}`} title="" />
                  <span class={styles['label']}>{props.word(`groups.list.${GROUP_LISTS[name].number}`)}</span>
                  <Show when={name === 'invitations' && invitationCount() > 0}>
                    <span class={[etchedStyles['box'], styles['count']]}>{invitationCount()}</span>
                  </Show>
                </button>
              )}
            </For>
          </section>
        )}
      </For>
      <button
        class={[etchedStyles['box'], styles['choice']]}
        type="button"
        onClick={() => props.controls.commands.prepareFounding()}
      >
        <ArtIcon name="group-list-founding" title="" />
        <span class={styles['label']}>{props.word('groups.create')}</span>
      </button>
    </nav>
  );
};
