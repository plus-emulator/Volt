import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './room-creator.module.css';

interface CreatorFooterProps {
  readonly onCreate: () => void;
  readonly onCancel: () => void;
}

export const CreatorFooter = (props: CreatorFooterProps) => {
  const readText = useWindowTexts();
  return (
    <div class={styles['buttons']}>
      <PushButton isMainAction onPress={props.onCreate}>
        {readText('navigator.createroom.create')}
      </PushButton>
      <PushButton onPress={props.onCancel}>{readText('generic.cancel')}</PushButton>
    </div>
  );
};
