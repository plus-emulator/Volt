import type { ScreenChoice } from '@volt/world';
import { PushButton } from '../push-button/push-button.tsx';
import { TextField } from '../text-field/text-field.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './screen-setup-panel.module.css';

interface ChoiceFieldsProps {
  readonly choice: ScreenChoice;
  readonly number: number;
  readonly onChange: (part: Partial<ScreenChoice>) => void;
  readonly onRemove: () => void;
}

export const LONGEST_NAME = 40;
const LONGEST_TEXT = 120;

export const ChoiceFields = (props: ChoiceFieldsProps) => {
  const readText = useWindowTexts();
  return (
    <div class={styles['choice']}>
      <TextField
        type="text"
        label={`${readText('wired.ui.cutscene.option_id')} ${props.number}`}
        hint={String(props.number)}
        text={props.choice.name}
        longestText={LONGEST_NAME}
        onInput={(name) => props.onChange({ name })}
      />
      <TextField
        type="text"
        label={readText('wired.ui.cutscene.option_text')}
        text={props.choice.text}
        longestText={LONGEST_TEXT}
        onInput={(text) => props.onChange({ text })}
      />
      <PushButton label={`${readText('wired.ui.cutscene.remove_option')} ${props.number}`} onPress={props.onRemove}>
        ×
      </PushButton>
    </div>
  );
};
