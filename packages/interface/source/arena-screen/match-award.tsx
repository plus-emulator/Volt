import type { ContestantResult } from '@volt/world';
import type { SnowstormControls } from '../snowstorm-controls.ts';
import { ContestantFigure } from './contestant-row.tsx';
import outlineStyles from '../outlined-text/outlined-text.module.css';
import styles from './match-result-card.module.css';

interface MatchAwardProps {
  readonly title: string;
  readonly winner: ContestantResult;
  readonly controls: SnowstormControls;
}

export const MatchAward = (props: MatchAwardProps) => (
  <figure class={styles['award']} data-team={props.winner.team}>
    <figcaption class={[styles['awardTitle'], outlineStyles['outlined']]}>{props.title}</figcaption>
    <span class={styles['awardPlace']}>
      <ContestantFigure contestant={props.winner} controls={props.controls} />
    </span>
    <b class={[styles['awardName'], outlineStyles['outlined']]}>{props.winner.name}</b>
  </figure>
);
