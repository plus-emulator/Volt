import { ConfirmedButton } from '../confirmed-button/confirmed-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './groups-panel.module.css';

interface RejectAllButtonProps {
  readonly isDisabled: boolean;
  readonly onReject: () => void;
}

export const RejectAllButton = (props: RejectAllButtonProps) => {
  const readText = useWindowTexts();
  return (
    <span class={styles['rejectAll']}>
      <ConfirmedButton
        title={readText('groups.invitation.reject_all')}
        question={readText('groups.invitation.reject_all.title')}
        consequence={readText('groups.invitation.reject_all.confirm')}
        isDisabled={props.isDisabled}
        onConfirm={props.onReject}
      />
    </span>
  );
};
