import styles from './friend-tabs.module.css';

interface TurnArrowProps {
  readonly label: string;
  readonly children: string;
  readonly isDisabled: boolean;
  readonly onPress: () => void;
}

export const TurnArrow = (props: TurnArrowProps) => (
  <button
    class={styles['arrow']}
    type="button"
    aria-label={props.label}
    disabled={props.isDisabled}
    onClick={() => props.onPress()}
  >
    {props.children}
  </button>
);
