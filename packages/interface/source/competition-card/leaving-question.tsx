import { onSettled } from 'solid-js';
import type { CampaignTexts } from '../campaign-texts.ts';
import type { HotelControls } from '../hotel-controls.ts';
import styles from './competition-card.module.css';

interface LeavingQuestionProps {
  readonly kind: 'submit' | 'vote';
  readonly texts: CampaignTexts;
  readonly controls: Pick<HotelControls, 'campaigns'>;
}

const SHOWN_MILLISECONDS = 3000;

export const LeavingQuestion = (props: LeavingQuestionProps) => {
  const { close, mute } = props.controls.campaigns.competitionCommands;
  onSettled(() => {
    const timer = setTimeout(close, SHOWN_MILLISECONDS);
    return () => clearTimeout(timer);
  });
  return (
    <aside class={styles['leaving']}>
      <p>{props.texts.read(`roomcompetition.dontshowagain.info.${props.kind}`)}</p>
      <button type="button" onClick={mute}>
        {props.texts.read('roomcompetition.dontshowagain.dontshow')}
      </button>
    </aside>
  );
};
