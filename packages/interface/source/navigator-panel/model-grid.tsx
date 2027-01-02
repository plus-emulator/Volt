import type { RoomModel } from '@volt/world';
import { For, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { loadPanelArt } from '../panel-art.ts';
import scrollStyles from '../plain-scrollbar/plain-scrollbar.module.css';
import { useWindowTexts } from '../window-texts.tsx';
import { ClubOffer } from './club-offer.tsx';
import styles from './model-grid.module.css';

interface ModelGridProps {
  readonly models: readonly RoomModel[];
  readonly selectedName: string;
  readonly isClubMember: boolean;
  readonly locateImage: (path: string) => string;
  readonly onSelect: (modelName: string) => void;
  readonly onOpenClub: () => void;
}

export const ModelGrid = (props: ModelGridProps) => {
  loadPanelArt('plain-scrollbar');
  const readText = useWindowTexts();
  return (
    <fieldset class={styles['models']}>
      <legend class={styles['title']}>{readText('navigator.createroom.chooselayoutcaption')}</legend>
      <div class={[styles['list'], scrollStyles['plain']]}>
        <For each={props.models}>
          {({ imageName, name, requiredClubLevel, tileCount }) => (
            <button
              class={styles['model']}
              type="button"
              aria-pressed={name === props.selectedName ? 'true' : 'false'}
              onClick={() => props.onSelect(name)}
            >
              <img src={props.locateImage(`newroom/${imageName}.png`)} alt="" decoding="async" />
              <span class={styles['size']}>
                {tileCount} {readText('navigator.createroom.tilesize')}
              </span>
              <Show when={requiredClubLevel > 0}>
                <span class={styles['club']}>
                  <ArtIcon name="model-club" title="HC" />
                </span>
              </Show>
            </button>
          )}
        </For>
        <Show when={!props.isClubMember}>
          <ClubOffer onOpen={props.onOpenClub} />
        </Show>
      </div>
    </fieldset>
  );
};
