import { type Element as SolidElement, untrack } from 'solid-js';
import { loadPanelArt } from '../panel-art.ts';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './look-button.module.css';

const LOOK_ART = { thick: 'alert', etched: 'etched-buttons', plain: 'plain-buttons' };

export type ButtonLook = keyof typeof LOOK_ART;

interface LookButtonProps {
  readonly look: ButtonLook | undefined;
  readonly children: SolidElement;
  readonly label?: string;
  readonly isDisabled?: boolean;
  readonly isPressed?: boolean;
  readonly isMainAction?: boolean;
  readonly onPress: () => void;
}

export const LookButton = (props: LookButtonProps) => {
  const look = untrack(() => props.look);
  if (look) loadPanelArt(LOOK_ART[look]);
  return (
    <span class={styles['look']} data-look={look}>
      <PushButton {...props} />
    </span>
  );
};
