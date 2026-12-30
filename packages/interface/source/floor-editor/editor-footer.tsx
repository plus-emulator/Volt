import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './floor-editor.module.css';

interface EditorFooterProps {
  readonly hasDoorOnFloor: boolean;
  readonly isPlanTextOpen: boolean;
  readonly onRevert: () => void;
  readonly onTogglePlanText: () => void;
  readonly onClose: () => void;
  readonly onSave: () => void;
}

export const EditorFooter = (props: EditorFooterProps) => {
  const text = useWindowTexts();
  return (
    <>
      <p class={styles['hint']}>
        {props.hasDoorOnFloor ? 'Saving sends everybody out and back in.' : 'Put the door on a tile of the floor.'}
      </p>
      <div class={styles['footer']}>
        <PushButton onPress={() => props.onRevert()}>{text('floor.plan.editor.reload')}</PushButton>
        <PushButton isPressed={props.isPlanTextOpen} onPress={() => props.onTogglePlanText()}>
          {text('floor.plan.editor.import.export')}
        </PushButton>
        <PushButton onPress={() => props.onClose()}>{text('floor.plan.editor.cancel')}</PushButton>
        <PushButton isMainAction isDisabled={!props.hasDoorOnFloor} onPress={() => props.onSave()}>
          {text('floor.plan.editor.save')}
        </PushButton>
      </div>
    </>
  );
};
