import { PushButton } from '../push-button/push-button.tsx';
import styles from './avatar-menu.module.css';

interface SubmenuButtonProps {
  readonly title: string;
  readonly onPress: () => void;
}

export const SubmenuButton = (props: SubmenuButtonProps) => (
  <PushButton onPress={props.onPress}>
    {props.title}
    <span class={styles['next']} />
  </PushButton>
);

export const BackButton = (props: Pick<SubmenuButtonProps, 'onPress'>) => (
  <PushButton onPress={props.onPress}>
    <span class={styles['back']} />
    Back
  </PushButton>
);
