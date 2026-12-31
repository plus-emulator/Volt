import { createSignal, type Element as SolidElement, Show } from 'solid-js';
import buttonStyles from '../push-button/push-button.module.css';
import { useWindowTexts } from '../window-texts.tsx';
import { EditedText, type EditedTextProps } from './edited-text.tsx';
import styles from './message-editor.module.css';

interface EditableTextProps extends Omit<EditedTextProps, 'onFinish'> {
  readonly children: SolidElement;
  readonly onChange: (text: string) => void;
}

export const EditableText = (props: EditableTextProps) => {
  const readText = useWindowTexts();
  const [isEdited, setIsEdited] = createSignal(false);
  const finish = (written: string | undefined): void => {
    setIsEdited(false);
    if (written !== undefined) props.onChange(written === props.usualText ? '' : written);
  };
  return (
    <Show when={!isEdited()} fallback={<EditedText {...props} onFinish={finish} />}>
      <button
        class={props.look === 'button' ? buttonStyles['button'] : [styles['text'], styles[props.look]]}
        type="button"
        title={readText('wired.ui.editor.edit')}
        data-main-action={props.isMainAction ? '' : undefined}
        onDblClick={() => setIsEdited(true)}
        onClick={({ detail }) => {
          if (detail === 0) setIsEdited(true);
        }}
      >
        <span>{props.children}</span>
      </button>
    </Show>
  );
};
