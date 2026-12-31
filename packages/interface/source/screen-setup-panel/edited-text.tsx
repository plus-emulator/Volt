import { Show, untrack } from 'solid-js';
import { isComposing } from '../is-composing.ts';
import textStyles from '../text-field/text-field.module.css';
import styles from './message-editor.module.css';

export interface EditedTextProps {
  readonly look: 'title' | 'body' | 'button';
  readonly isMainAction?: boolean;
  readonly label: string;
  readonly text: string;
  readonly usualText?: string;
  readonly longestText: number;
  readonly onFinish: (written: string | undefined) => void;
}

export const EditedText = (props: EditedTextProps) => {
  let hasFinished = false;
  const finish = (written: string | undefined): void => {
    if (hasFinished) return;
    hasFinished = true;
    props.onFinish(written);
  };
  const isSaving = ({ ctrlKey, key, metaKey }: KeyboardEvent): boolean =>
    key === 'Enter' && (props.look !== 'body' || ctrlKey || metaKey);
  const prepare = (field: HTMLElement & { value: string; select: () => void }): void => {
    const takeKey = (event: KeyboardEvent): void => {
      if (isComposing(event) || (event.key !== 'Escape' && !isSaving(event))) return;
      event.preventDefault();
      event.stopPropagation();
      finish(event.key === 'Escape' ? undefined : field.value);
    };
    field.addEventListener('keydown', takeKey);
    field.addEventListener('blur', () => finish(field.value));
    field.value = untrack(() => props.text || (props.usualText ?? ''));
    queueMicrotask(() => field.select());
  };
  const looks = () => [props.look !== 'button' && textStyles['field'], styles['field'], styles[props.look]];
  return (
    <Show
      when={props.look === 'body'}
      fallback={
        <input
          ref={prepare}
          class={looks()}
          type="text"
          aria-label={props.label}
          autocomplete="off"
          data-main-action={props.isMainAction ? '' : undefined}
          maxlength={props.longestText}
        />
      }
    >
      <textarea ref={prepare} class={looks()} aria-label={props.label} maxlength={props.longestText} />
    </Show>
  );
};
