import { createDraft } from '../create-draft.ts';
import { LabelledField } from '../labelled-field/labelled-field.tsx';
import { TextField } from '../text-field/text-field.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './bot-bubble.module.css';
import { BubbleButtons } from './bubble-buttons.tsx';

const LONGEST_NAME = 15;

interface BotNameFormProps {
  readonly name: string;
  readonly onRename: (name: string) => void;
  readonly onClose: () => void;
}

export const BotNameForm = (props: BotNameFormProps) => {
  const readText = useWindowTexts();
  const [draft, setDraft] = createDraft(() => props.name);
  const save = (): void => {
    props.onRename(draft().trim());
    props.onClose();
  };
  return (
    <div class={styles['name']}>
      <LabelledField title={readText('bot.skill.name.configuration.new.name')}>
        <TextField
          type="text"
          label={readText('bot.skill.name.configuration.new.name')}
          hint=""
          text={draft()}
          longestText={LONGEST_NAME}
          onInput={setDraft}
          onEnter={save}
        />
      </LabelledField>
      <BubbleButtons canSave={draft().trim() !== ''} onCancel={props.onClose} onSave={save} />
    </div>
  );
};
