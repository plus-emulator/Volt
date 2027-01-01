import type { GroupListName } from '@volt/world';
import { type Element as SolidElement, For, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { followSource } from '../follow-source.ts';
import type { GroupControls } from '../group-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { GROUP_LISTS } from './group-lists.ts';
import etchedStyles from '../etched-box/etched-box.module.css';
import styles from './group-navigation.module.css';

interface GroupNavigationProps {
  readonly chosen: GroupListName;
  readonly controls: GroupControls;
  readonly onChoose: (list: GroupListName) => void;
  readonly children: SolidElement;
}

const SECTIONS = [
  { key: 'discover', names: ['popular', 'newest'] },
  { key: 'yours', names: ['joined', 'owned', 'administered', 'invitations'] },
] as const;

export const GroupNavigation = (props: GroupNavigationProps) => {
  const readText = useWindowTexts();
  const invitationCount = followSource(props.controls.groups, (groups) => groups.invitationCount);
  return (
    <nav class={[etchedStyles['box'], styles['navigation']]} aria-label="Group lists">
      <For each={SECTIONS}>
        {({ key, names }) => (
          <section class={styles['section']}>
            <h3 class={styles['title']}>{readText(`groups.navigation.${key}`)}</h3>
            <For each={names}>
              {(name) => (
                <button
                  class={[etchedStyles['box'], styles['choice']]}
                  type="button"
                  aria-pressed={props.chosen === name ? 'true' : 'false'}
                  onClick={() => props.onChoose(name)}
                >
                  <ArtIcon name={`group-list-${name}`} title="" />
                  <span class={styles['label']}>{readText(`groups.list.${GROUP_LISTS[name].number}`)}</span>
                  <Show when={name === 'invitations' && invitationCount() > 0}>
                    <span class={[etchedStyles['box'], styles['count']]}>{invitationCount()}</span>
                  </Show>
                </button>
              )}
            </For>
          </section>
        )}
      </For>
      {props.children}
    </nav>
  );
};
