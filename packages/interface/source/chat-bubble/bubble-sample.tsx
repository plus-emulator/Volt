import styles from './chat-bubble.module.css';

interface BubbleSampleProps {
  readonly bubbleStyle: number;
}

export const BubbleSample = (props: BubbleSampleProps) => (
  <span class={[styles['bubble'], styles['pointing'], styles['sample']]} data-bubble={props.bubbleStyle}>
    Hi!
  </span>
);
