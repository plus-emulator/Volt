import type { TeamMember } from '@volt/world';
import { type Element as SolidElement, useContext } from 'solid-js';
import { LoadedImage } from '../painted-image/painted-image.tsx';
import { PainterProvider } from '../painters.ts';
import type { SnowstormControls } from '../snowstorm-controls.ts';
import styles from './contestant-row.module.css';

interface ContestantRowProps {
  readonly member: TeamMember;
  readonly isMarked: boolean;
  readonly controls: Pick<SnowstormControls, 'dressForTeam'>;
  readonly score: SolidElement;
  readonly children: SolidElement;
  readonly corner?: SolidElement;
}

const TOWARDS_THE_MIDDLE: Readonly<Record<number, number>> = { 1: 2, 2: 4 };

export const ContestantFigure = (props: Pick<ContestantRowProps, 'member' | 'controls'>) => {
  const { loadFigureImage } = useContext(PainterProvider);
  const load = (figure: string): Promise<ImageData | undefined> =>
    loadFigureImage({ figure, kind: 'player' }, TOWARDS_THE_MIDDLE[props.member.team]);
  return (
    <span class={styles['figure']}>
      <LoadedImage source={props.controls.dressForTeam(props.member.figure, props.member.team)} load={load} />
    </span>
  );
};

export const ContestantRow = (props: ContestantRowProps) => (
  <div class={styles['row']} data-team={props.member.team}>
    <span class={styles['place']} data-marked={props.isMarked ? '' : undefined}>
      <ContestantFigure member={props.member} controls={props.controls} />
      {props.corner}
    </span>
    <div class={styles['facts']}>
      <b class={styles['name']}>{props.member.name}</b>
      {props.children}
    </div>
    <span class={styles['score']}>{props.score}</span>
  </div>
);
