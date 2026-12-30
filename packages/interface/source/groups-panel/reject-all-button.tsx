import { ConfirmedButton } from '../confirmed-button/confirmed-button.tsx';
import type { TextReader } from '../window-texts.tsx';
import styles from './groups-panel.module.css';

interface RejectAllButtonProps {
  readonly word: TextReader;
  readonly onReject: () => void;
}

export const RejectAllButton = (props: RejectAllButtonProps) => (
  <span class={styles['rejectAll']}>
    <ConfirmedButton
      title={props.word('groups.invitation.reject_all')}
      question={props.word('groups.invitation.reject_all.title')}
      consequence={props.word('groups.invitation.reject_all.confirm')}
      onConfirm={props.onReject}
    />
  </span>
);
