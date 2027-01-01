import { Loading, Show } from 'solid-js';
import type { SelectedFurniture } from '../building-controls.ts';
import { loadPanelArt } from '../panel-art.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { ChestMarks } from './chest-facts.tsx';
import styles from './furniture-card.module.css';
import { FurniturePicture } from './furniture-picture.tsx';
import { LimitedPlate } from './limited-plate.tsx';

interface FurnitureShowcaseProps {
  readonly furniture: SelectedFurniture;
  readonly controls: Pick<HotelControls, 'building' | 'contents'>;
}

export const FurnitureShowcase = (props: FurnitureShowcaseProps) => {
  loadPanelArt('furniture-card');
  const { building, contents } = props.controls;
  return (
    <div
      class={styles['picture']}
      data-limited={props.furniture.limitedEdition ? '' : undefined}
      data-rare={props.furniture.seedRarity === undefined ? undefined : ''}
      data-music={building.isMusicPlayer(props.furniture) ? '' : undefined}
    >
      <Loading>
        <FurniturePicture furniture={props.furniture} loadFurniturePainter={building.loadFurniturePainter} />
      </Loading>
      <Show when={props.furniture.limitedEdition}>
        {(edition) => <LimitedPlate serialNumber={edition().serialNumber} seriesSize={edition().seriesSize} />}
      </Show>
      <Show when={props.furniture.seedRarity !== undefined}>
        <b class={styles['rarity']}>{props.furniture.seedRarity}</b>
      </Show>
      <Show when={props.furniture.chest?.isWired}>
        <ChestMarks isLocked={props.furniture.chest?.isLocked ?? false} locateImage={contents.locateImage} />
      </Show>
    </div>
  );
};
