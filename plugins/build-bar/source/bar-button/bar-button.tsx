import styles from './bar-button.module.css';

interface BarButtonProps {
  readonly label: string;
  readonly mark: 'plus' | 'minus' | 'cross' | 'pencil' | 'left' | 'right' | 'up' | 'down';
  readonly isExpanded?: boolean;
  readonly onPress: () => void;
}

export const BarButton = (props: BarButtonProps) => (
  <button
    class={styles['button']}
    type="button"
    title={props.label}
    aria-label={props.label}
    aria-expanded={props.isExpanded === undefined ? undefined : props.isExpanded ? 'true' : 'false'}
    onClick={() => props.onPress()}
  >
    <span class={styles['mark']} data-mark={props.mark} />
  </button>
);
