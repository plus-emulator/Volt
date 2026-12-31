import { LookButton } from '../look-button/look-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './floor-editor.module.css';

interface EditorFooterProps {
  readonly isPlanTextOpen: boolean;
  readonly onRevert: () => void;
  readonly onTogglePlanText: () => void;
  readonly onClose: () => void;
  readonly onSave: () => void;
}

export const EditorFooter = (props: EditorFooterProps) => {
  const text = useWindowTexts();
  return (
    <div class={styles['footer']}>
      <LookButton look="thick" onPress={props.onRevert}>
        {text('floor.plan.editor.reload')}
      </LookButton>
      <LookButton look="thick" isPressed={props.isPlanTextOpen} onPress={props.onTogglePlanText}>
        {text('floor.plan.editor.import.export')}
      </LookButton>
      <LookButton look="thick" onPress={props.onClose}>
        {text('floor.plan.editor.cancel')}
      </LookButton>
      <LookButton look="thick" isMainAction onPress={props.onSave}>
        {text('floor.plan.editor.save')}
      </LookButton>
    </div>
  );
};
