import styles from './bubble-preview.module.css';

interface BubblePreviewProps {
  readonly bubbleStyle: number;
}

export const BubblePreview = (props: BubblePreviewProps) => (
  <span class={styles['preview']} data-bubble-preview={props.bubbleStyle} />
);
