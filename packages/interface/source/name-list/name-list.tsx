import { type Element as SolidElement, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { IS_TOUCH } from '../is-phone.ts';
import { loadPanelArt } from '../panel-art.ts';
import scrollStyles from '../plain-scrollbar/plain-scrollbar.module.css';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './name-list.module.css';

interface NamedEntry {
  readonly id?: number;
  readonly name: string;
}

interface NameListProps<Entry> {
  readonly entries: readonly Entry[];
  readonly chosenName?: string | undefined;
  readonly arrow?: 'left' | 'right';
  readonly onOpenProfile?: (accountId: number) => void;
  readonly onPress: (entry: Entry) => void;
  readonly children?: SolidElement;
}

const ROW_HEIGHT = IS_TOUCH ? 44 : 20;

export const NameList = <Entry extends NamedEntry>(props: NameListProps<Entry>) => {
  loadPanelArt('room-settings', 'plain-scrollbar');
  const readText = useWindowTexts();
  return (
    <div class={[styles['list'], scrollStyles['plain']]}>
      <VirtualGrid entries={props.entries} cellHeight={ROW_HEIGHT}>
        {(entry, position) => (
          <div class={styles['row']} data-is-shaded={position % 2 === 0 ? '' : undefined} data-arrow={props.arrow}>
            <button
              class={styles['name']}
              type="button"
              aria-pressed={props.chosenName === entry().name ? 'true' : undefined}
              onClick={() => props.onPress(entry())}
            >
              {entry().name}
            </button>
            <Show when={props.onOpenProfile && entry().id}>
              {(id) => (
                <button
                  class={styles['profile']}
                  type="button"
                  title={readText('group.members.showinfo')}
                  aria-label={`${readText('group.members.showinfo')}: ${entry().name}`}
                  onClick={() => props.onOpenProfile?.(id())}
                >
                  <ArtIcon name="friend-profile-window" title="" />
                  <ArtIcon name="friend-profile-window-hovered" title="" />
                </button>
              )}
            </Show>
          </div>
        )}
      </VirtualGrid>
      {props.children}
    </div>
  );
};
