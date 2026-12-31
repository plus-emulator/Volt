import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './change-name.module.css';

interface NameConfirmationProps {
  readonly name: string;
  readonly onConfirm: () => void;
  readonly onClose: () => void;
}

export const NameConfirmation = (props: NameConfirmationProps) => {
  const readText = useWindowTexts();
  return (
    <div class={styles['confirmation']}>
      <p>{readText('tutorial.name_change.info.confirm')}</p>
      <p>{readText('tutorial.name_change.confirm')}</p>
      <strong>{props.name}</strong>
      <footer class={styles['confirmations']}>
        <PushButton onPress={props.onConfirm}>{readText('generic.ok')}</PushButton>
        <PushButton onPress={props.onClose}>{readText('generic.cancel')}</PushButton>
      </footer>
    </div>
  );
};
