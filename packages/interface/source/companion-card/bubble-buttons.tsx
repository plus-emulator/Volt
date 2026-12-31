import { LookButton } from '../look-button/look-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './bot-bubble.module.css';

interface BubbleButtonsProps {
  readonly canSave?: boolean;
  readonly onCancel: () => void;
  readonly onSave: () => void;
}

export const BubbleButtons = (props: BubbleButtonsProps) => {
  const readText = useWindowTexts();
  return (
    <div class={styles['buttons']}>
      <LookButton look="thick" onPress={props.onCancel}>
        {readText('cancel')}
      </LookButton>
      <LookButton look="thick" isMainAction isDisabled={props.canSave === false} onPress={props.onSave}>
        {readText('save')}
      </LookButton>
    </div>
  );
};
