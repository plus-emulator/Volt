import { PushButton } from '../push-button/push-button.tsx';
import styles from './stack-details.module.css';

interface StackDetailsProps {
  readonly title: string;
  readonly canPlace: boolean;
  readonly onPlace: () => void;
}

export const StackDetails = (props: StackDetailsProps) => (
  <footer class={styles['details']}>
    <strong>{props.title}</strong>
    <PushButton isDisabled={!props.canPlace} onPress={props.onPlace}>
      Place in room
    </PushButton>
  </footer>
);
