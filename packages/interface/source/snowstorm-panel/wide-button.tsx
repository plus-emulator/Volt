import type { Element as SolidElement } from 'solid-js';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './wide-button.module.css';

interface WideButtonProps {
  readonly isDisabled?: boolean;
  readonly children: SolidElement;
  readonly onPress: () => void;
}

export const WideButton = (props: WideButtonProps) => (
  <div class={styles['wide']}>
    <PushButton isMainAction isDisabled={props.isDisabled ?? false} onPress={props.onPress}>
      {props.children}
    </PushButton>
  </div>
);
