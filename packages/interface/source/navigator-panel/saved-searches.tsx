import { For } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { followSource } from '../follow-source.ts';
import type { NavigatorControls } from '../navigator-controls.ts';
import { loadPanelArt } from '../panel-art.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { nameSection } from '../name-section.ts';
import styles from './saved-searches.module.css';

export const SavedSearches = (props: { readonly controls: NavigatorControls }) => {
  loadPanelArt('plain-buttons');
  const { browsing, commands, navigator } = props.controls;
  const readText = useWindowTexts();
  const searches = followSource(navigator, (source) => source.savedSearches);
  return (
    <section class={styles['pane']}>
      <h3 class={styles['title']}>
        <ArtIcon name="save-search" title="" />
        {readText('navigator.quick.links.title')}
      </h3>
      <ul class={styles['searches']}>
        <For each={searches()} keyed={({ id }) => id}>
          {(search) => {
            const name = () => [nameSection(readText, search().category), search().query].filter(Boolean).join(' - ');
            return (
              <li class={styles['search']}>
                <button
                  class={styles['open']}
                  type="button"
                  title={readText('navigator.tooltip.open.saved.search')}
                  onClick={() => browsing.changeSearch(search())}
                >
                  {name()}
                </button>
                <button
                  class={styles['forget']}
                  type="button"
                  title={readText('navigator.tooltip.remove.saved.search')}
                  aria-label={`Forget the search ${name()}`}
                  onClick={() => commands.forgetSearch(search().id)}
                >
                  <ArtIcon name="forget-search" title="×" />
                </button>
              </li>
            );
          }}
        </For>
      </ul>
    </section>
  );
};
