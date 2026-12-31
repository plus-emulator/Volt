import { createMemo, Loading, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { ContentsControls } from '../contents-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './furniture-card.module.css';

export const WIRED_ICON_PATH = 'catalogue/icon_80.png';
const CREDIT_CHEST_CLASSES = ['wf_storage_coins1', 'wf_storage_coins2'];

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
  readonly typeId: number;
  readonly controls: Pick<ContentsControls, 'loadFurnitureFinder'>;
}

export const ChestContents = (props: ChestContentsProps) => {
  const readText = useWindowTexts();
  const finder = createMemo(() => props.controls.loadFurnitureFinder());
  const holdsCredits = () => CREDIT_CHEST_CLASSES.some((name) => finder()(name)?.typeId === props.typeId);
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
