import { PushButton } from '../push-button/push-button.tsx';
import styles from './photo-action.module.css';

interface PhotoActionProps {
  readonly children: string;
  readonly isDisabled?: boolean;
  readonly onPress: () => void;
}

export const PhotoAction = (props: PhotoActionProps) => (
  <span class={styles['action']}>
    <PushButton isMainAction isDisabled={props.isDisabled} onPress={props.onPress}>
      {props.children}
    </PushButton>
  </span>
);
