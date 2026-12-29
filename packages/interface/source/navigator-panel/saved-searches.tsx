import { For, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { NavigatorControls } from '../navigator-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './room-sections.module.css';

interface SavedSearchesProps {
  readonly controls: NavigatorControls;
  readonly nameCategory: (category: string) => string | undefined;
}

export const SavedSearches = (props: SavedSearchesProps) => {
  const { changeSearch, choices, navigator } = props.controls;
  const searches = followSource(navigator, (source) => source.savedSearches);
  return (
    <Show when={searches().length > 0}>
      <details class={styles['section']} open>
        <summary class={styles['title']}>Saved searches</summary>
        <ul class={styles['searches']}>
          <For each={searches()}>
            {({ category, id, query }) => (
              <li class={styles['search']}>
                <PushButton onPress={() => changeSearch({ category, query })}>
                  {[query, props.nameCategory(category) ?? category].filter(Boolean).join(' in ')}
                </PushButton>
                <PushButton label={`Forget the search ${query}`} onPress={() => choices.forgetSearch(id)}>
                  ×
                </PushButton>
              </li>
            )}
          </For>
        </ul>
      </details>
    </Show>
  );
};
