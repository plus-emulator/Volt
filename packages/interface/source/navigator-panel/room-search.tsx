import { OWN_ROOMS } from '@volt/world';
import { createEffect, createMemo, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { TabBar } from '../tab-bar/tab-bar.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { CompetitionPager } from './competition-pager.tsx';
import { createQueryDraft } from './create-query-draft.ts';
import type { RunningSearch } from './follow-room-search.ts';
import { NavigatorFooter } from './navigator-footer.tsx';
import styles from './navigator-panel.module.css';
import { RoomResults } from './room-results.tsx';
import { SavedSearches } from './saved-searches.tsx';
import { SearchBar } from './search-bar.tsx';

const TABS = ['official_view', 'hotel_view', 'roomads_view', OWN_ROOMS] as const;

interface RoomSearchProps {
  readonly controls: Pick<
    HotelControls,
    'campaigns' | 'contributions' | 'groups' | 'links' | 'locateImage' | 'navigator' | 'player' | 'profile'
  >;
  readonly running: RunningSearch;
  readonly onCreate: () => void;
  readonly onClose: () => void;
}

export const RoomSearch = (props: RoomSearchProps) => {
  const { browsing, commands, navigator } = props.controls.navigator;
  const readText = useWindowTexts();
  const tabs = createMemo(() => TABS.map((value) => ({ value, title: readText(`navigator.toplevelview.${value}`) })));
  const { search } = browsing;
  const draft = createQueryDraft(browsing);
  const chosenTab = createMemo<string | undefined>((kept) => TABS.find((tab) => tab === search().category) ?? kept);
  const hasSavedSearches = followSource(navigator, ({ window }) => window?.isPaneOpen ?? false);
  const toggleSavedSearches = (): void => {
    const { window } = navigator;
    if (window) commands.rememberWindow({ ...window, isPaneOpen: !window.isPaneOpen });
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
      <div class={styles['body']} data-part="room-search">
        <Show when={hasSavedSearches()}>
          <SavedSearches controls={props.controls.navigator} />
        </Show>
        <div class={styles['search']}>
          <SearchBar draft={draft} onRepeat={() => props.running.start(search())} />
          <RoomResults controls={props.controls} running={props.running} />
          <CompetitionPager controls={props.controls.navigator} running={props.running} />
          <NavigatorFooter
            controls={props.controls.navigator}
            links={props.controls.links}
            onCreate={props.onCreate}
            onClose={props.onClose}
          />
        </div>
      </div>
    </div>
  );
};
