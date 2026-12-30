import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './floor-editor.module.css';

interface EditorFooterProps {
  readonly hasDoorOnFloor: boolean;
  readonly isPlanTextOpen: boolean;
  readonly onRevert: () => void;
  readonly onTogglePlanText: () => void;
  readonly onSave: () => void;
}

export const EditorFooter = (props: EditorFooterProps) => {
  const readText = useWindowTexts();
  return (
    <div class={styles['footer']}>
      <PushButton onPress={props.onRevert}>Start over</PushButton>
      <p class={styles['hint']}>
        {props.hasDoorOnFloor ? 'Saving sends everybody out and back in.' : 'Put the door on a tile of the floor.'}
      </p>
      <PushButton isPressed={props.isPlanTextOpen} onPress={props.onTogglePlanText}>
        {readText('floor.plan.editor.import.export')}
      </PushButton>
      <PushButton isMainAction isDisabled={!props.hasDoorOnFloor} onPress={props.onSave}>
        Save
      </PushButton>
    </div>
  );
};
