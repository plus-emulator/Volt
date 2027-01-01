import styles from './vote-stage.module.css';
import { VoteStage } from './vote-stage.tsx';

interface StageNoteProps {
  readonly pictureUrl: string;
  readonly title: string;
  readonly text: string;
}

export const StageNote = (props: StageNoteProps) => (
  <VoteStage>
    <img class={styles['picture']} src={props.pictureUrl} alt="" draggable="false" />
    <strong class={styles['title']}>{props.title}</strong>
    <p class={styles['text']}>{props.text}</p>
  </VoteStage>
);
