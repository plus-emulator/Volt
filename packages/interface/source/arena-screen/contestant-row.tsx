import type { TeamMember } from '@volt/world';
import { type Element as SolidElement, useContext } from 'solid-js';
import { LoadedImage } from '../painted-image/painted-image.tsx';
import { PainterProvider } from '../painters.ts';
import type { SnowstormControls } from '../snowstorm-controls.ts';
import outlineStyles from '../outlined-text/outlined-text.module.css';
import styles from './contestant-row.module.css';
import { BLUE_TEAM, RED_TEAM } from './teams.ts';

interface ContestantRowProps {
  readonly contestant: TeamMember;
  readonly isMarked: boolean;
  readonly controls: Pick<SnowstormControls, 'dressForTeam'>;
  readonly score: SolidElement;
  readonly children: SolidElement;
  readonly corner?: SolidElement;
}

const TOWARDS_THE_MIDDLE: Readonly<Record<number, number>> = { [BLUE_TEAM]: 2, [RED_TEAM]: 4 };

export const ContestantFigure = (props: Pick<ContestantRowProps, 'contestant' | 'controls'>) => {
  const { loadFigureImage } = useContext(PainterProvider);
  const load = (figure: string): Promise<ImageData | undefined> =>
    loadFigureImage({ figure, kind: 'player' }, TOWARDS_THE_MIDDLE[props.contestant.team]);
  return (
    <span class={styles['figure']}>
      <LoadedImage source={props.controls.dressForTeam(props.contestant.figure, props.contestant.team)} load={load} />
    </span>
  );
};

export const ContestantRow = (props: ContestantRowProps) => (
  <div class={styles['row']} data-team={props.contestant.team}>
    <span class={styles['place']} data-marked={props.isMarked ? '' : undefined}>
      <ContestantFigure contestant={props.contestant} controls={props.controls} />
      {props.corner}
    </span>
    <div class={styles['facts']}>
      <b class={[styles['name'], outlineStyles['outlined']]}>{props.contestant.name}</b>
      {props.children}
    </div>
    <span class={[styles['score'], outlineStyles['outlined']]}>{props.score}</span>
  </div>
);
