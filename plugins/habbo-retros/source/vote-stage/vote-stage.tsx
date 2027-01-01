import type { Element as SolidElement } from 'solid-js';
import styles from './vote-stage.module.css';

interface VoteStageProps {
  readonly children: SolidElement;
}

export const VoteStage = (props: VoteStageProps) => <section class={styles['stage']}>{props.children}</section>;
