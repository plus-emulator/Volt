import { PushButton } from '@volt/plugin-api';
import styles from './pick-up-button.module.css';

interface PickUpButtonProps {
  readonly title: string;
  readonly isDisabled: boolean;
  readonly onPress: () => void;
}

export const PickUpButton = (props: PickUpButtonProps) => (
  <span class={styles['danger']}>
    <PushButton isDisabled={props.isDisabled} onPress={props.onPress}>
      {props.title}
    </PushButton>
  </span>
);
