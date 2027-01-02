import styles from './ready-button.module.css';

interface ReadyButtonProps {
  readonly children: string;
  readonly isDisabled?: boolean;
  readonly onPress: () => void;
}

export const ReadyButton = (props: ReadyButtonProps) => (
  <button class={styles['ready']} type="button" disabled={props.isDisabled} onClick={() => props.onPress()}>
    {props.children}
  </button>
);
