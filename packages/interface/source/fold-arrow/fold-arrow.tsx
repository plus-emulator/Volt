import styles from './fold-arrow.module.css';

interface FoldArrowProps {
  readonly side: 'start' | 'end';
  readonly label: string;
  readonly isFolded: boolean;
  readonly onPress: () => void;
}

export const FoldArrow = (props: FoldArrowProps) => (
  <button
    class={styles['arrow']}
    data-part="fold-arrow"
    data-side={props.side}
    type="button"
    title={props.label}
    aria-label={props.label}
    aria-expanded={props.isFolded ? 'false' : 'true'}
    onClick={() => props.onPress()}
  />
);
