import styles from './friend-tabs.module.css';

interface TurnArrowProps {
  readonly side: 'previous' | 'next';
  readonly label: string;
  readonly isDisabled: boolean;
  readonly onPress: () => void;
}

export const TurnArrow = (props: TurnArrowProps) => (
  <button
    class={styles['arrow']}
    data-side={props.side}
    type="button"
    aria-label={props.label}
    title={props.label}
    disabled={props.isDisabled}
    onClick={() => props.onPress()}
  />
);
