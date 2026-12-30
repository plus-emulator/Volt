import { LookButton } from '../look-button/look-button.tsx';
import styles from './forum-buttons.module.css';

interface ForumButtonsProps {
  readonly cancelTitle: string;
  readonly sendTitle: string;
  readonly canSend: boolean;
  readonly onCancel: () => void;
  readonly onSend: () => void;
}

export const ForumButtons = (props: ForumButtonsProps) => (
  <div class={[styles['looks'], styles['pair']]}>
    <LookButton look="thick" onPress={props.onCancel}>
      {props.cancelTitle}
    </LookButton>
    <LookButton look="thick" isMainAction isDisabled={!props.canSend} onPress={props.onSend}>
      {props.sendTitle}
    </LookButton>
  </div>
);
