import { createMemo, Loading, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { BuildingControls, SelectedFurniture } from '../building-controls.ts';
import type { ContentsControls } from '../contents-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './furniture-card.module.css';

export const WIRED_ICON_PATH = 'catalogue/icon_80.png';

interface ChestMarksProps {
  readonly isLocked: boolean;
  readonly locateImage: ContentsControls['locateImage'];
}

export const ChestMarks = (props: ChestMarksProps) => (
  <span class={styles['chestMarks']}>
    <Show when={props.isLocked}>
      <ArtIcon name="chest-locked" title="" />
    </Show>
    <img src={props.locateImage(WIRED_ICON_PATH)} alt="" />
  </span>
);

interface ChestContentsProps {
  readonly amount: number;
  readonly furniture: SelectedFurniture;
  readonly building: Pick<BuildingControls, 'loadTraits'>;
}

export const ChestContents = (props: ChestContentsProps) => {
  const readText = useWindowTexts();
  const hasTrait = createMemo(() => props.building.loadTraits());
  const holdsCredits = () => hasTrait()(props.furniture, 'creditChest');
  return (
    <p class={styles['fact']}>
      <Loading>
        {readText(holdsCredits() ? 'infostand.chest_contents.coin' : 'infostand.chest_contents.furni', {
          amount: props.amount,
        })}
      </Loading>
    </p>
  );
};
