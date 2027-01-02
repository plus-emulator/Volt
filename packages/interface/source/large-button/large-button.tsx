import { loadPanelArt } from '../panel-art.ts';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './large-button.module.css';

interface LargeButtonProps {
  readonly color: 'gray' | 'green' | 'red';
  readonly children: string;
  readonly onPress: () => void;
}

export const LargeButton = (props: LargeButtonProps) => {
  loadPanelArt('help');
  return (
    <span class={styles['large']} data-part={props.color === 'red' ? 'danger' : undefined} data-color={props.color}>
      <PushButton onPress={props.onPress}>{props.children}</PushButton>
    </span>
  );
};
