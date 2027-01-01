import { createEffect, createMemo, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { followSource } from '../follow-source.ts';
import type { NavigatorControls } from '../navigator-controls.ts';
import { TabBar } from '../tab-bar/tab-bar.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { createQueryDraft } from './create-query-draft.ts';
import type { RunningSearch } from './follow-room-search.ts';
import { NavigatorFooter } from './navigator-footer.tsx';
import styles from './navigator-panel.module.css';
import { RoomSections } from './room-sections.tsx';
import { SavedSearches } from './saved-searches.tsx';
import { SearchBar } from './search-bar.tsx';

const TABS = ['official_view', 'hotel_view', 'roomads_view', 'myworld_view'] as const;

interface RoomSearchProps {
  readonly controls: NavigatorControls;
  readonly running: RunningSearch;
  readonly onCreate: () => void;
  readonly onClose: () => void;
}

export const RoomSearch = (props: RoomSearchProps) => {
  const { choices, navigator } = props.controls;
  const readText = useWindowTexts();
  const tabs = createMemo(() => TABS.map((value) => ({ value, title: readText(`navigator.toplevelview.${value}`) })));
  const search = followSource(navigator, (source) => source.search);
  const draft = createQueryDraft(navigator);
  const chosenTab = createMemo<string | undefined>((kept) => TABS.find((tab) => tab === search().category) ?? kept);
  const hasSavedSearches = followSource(navigator, ({ window }) => window?.isPaneOpen ?? false);
  const toggleSavedSearches = (): void => {
    const { window } = navigator;
    if (window) choices.rememberWindow({ ...window, isPaneOpen: !window.isPaneOpen });
  };

  createEffect(search, (wanted) => props.running.start(wanted));

  return (
    <div class={styles['navigator']}>
      <nav class={styles['shelf']} title={readText('navigator.tooltip.select.tab')}>
        <button
          class={styles['saved']}
          type="button"
          title={readText('navigator.tooltip.left.show.hide')}
          aria-label={readText('navigator.quick.links.title')}
          aria-expanded={hasSavedSearches() ? 'true' : 'false'}
          onClick={toggleSavedSearches}
        >
          <ArtIcon name="save-search" title="★" />
        </button>
        <TabBar tabs={tabs()} chosen={chosenTab()} onChoose={draft.chooseCategory} />
      </nav>
      <div class={styles['body']}>
        <Show when={hasSavedSearches()}>
          <SavedSearches controls={props.controls} />
        </Show>
        <div class={styles['search']}>
          <SearchBar draft={draft} onRepeat={() => props.running.start(search())} />
          <div class={styles['results']} aria-busy={props.running.isBusy() ? 'true' : 'false'}>
            <Show when={props.running.foundRooms()}>
              {(shownRooms) => <RoomSections found={shownRooms()} controls={props.controls} />}
            </Show>
          </div>
          <NavigatorFooter {...props} />
        </div>
      </div>
    </div>
  );
};
