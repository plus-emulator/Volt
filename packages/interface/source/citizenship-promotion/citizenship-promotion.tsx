import { onSettled, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { loadPanelArt } from '../panel-art.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './citizenship-promotion.module.css';

export interface CitizenshipPromotionProps {
  readonly controls: Pick<HotelControls, 'progress'>;
  readonly onOpen: () => void;
}

export const CitizenshipPromotion = (props: CitizenshipPromotionProps) => {
  loadPanelArt('citizenship-promotion');
  const readText = useWindowTexts();
  const { commands, progress } = props.controls.progress;
  const isUnfinished = followSource(
    progress,
    ({ citizenshipStanding: standing }) => standing !== undefined && standing.level < standing.highestLevel,
  );
  onSettled(commands.checkCitizenship);
  return (
    <Show when={isUnfinished()}>
      <button class={styles['promotion']} type="button" onClick={props.onOpen}>
        {readText('talentpromo.citizenship.title')}
        <span class={styles['icon']}>
          <ArtIcon name="citizenship" title="" />
        </span>
      </button>
    </Show>
  );
};
