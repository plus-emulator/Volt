import type { ScreenChoice } from '@volt/world';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { TextField } from '../text-field/text-field.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './choices-editor.module.css';
import { NameField } from './name-field.tsx';
import { LONGEST_NAME } from './screen-limits.ts';

interface ChoiceRowProps {
  readonly choice: ScreenChoice;
  readonly number: number;
  readonly canRemove: boolean;
  readonly onChange: (part: Partial<ScreenChoice>) => void;
  readonly onRemove: () => void;
}

const LONGEST_TEXT = 120;

export const ChoiceRow = (props: ChoiceRowProps) => {
  const readText = useWindowTexts();
  return (
    <div class={styles['choice']}>
      <strong>{props.number}</strong>
      <TextField
        type="text"
        label={readText('wired.ui.cutscene.option_text')}
        text={props.choice.text}
        longestText={LONGEST_TEXT}
        onInput={(text) => props.onChange({ text })}
      />
      <span>{readText('wired.ui.cutscene.option_id')}</span>
      <NameField
        label={`${readText('wired.ui.cutscene.option_id')} ${props.number}`}
        hint={String(props.number)}
        name={props.choice.name}
        longestName={LONGEST_NAME}
        onInput={(name) => props.onChange({ name })}
      />
      <button
        class={styles['remove']}
        type="button"
        aria-label={`${readText('wired.ui.cutscene.remove_option')} ${props.number}`}
        title={readText('wired.ui.cutscene.remove_option')}
        disabled={!props.canRemove}
        onClick={() => props.onRemove()}
      >
        <ArtIcon name="remove-line" title="" />
      </button>
    </div>
  );
};
