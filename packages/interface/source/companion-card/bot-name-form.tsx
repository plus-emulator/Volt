import { createDraft } from '../create-draft.ts';
import { LabelledField } from '../labelled-field/labelled-field.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { TextField } from '../text-field/text-field.tsx';
import styles from './bot-bubble.module.css';

const LONGEST_NAME = 15;

interface BotNameFormProps {
  readonly name: string;
  readonly onRename: (name: string) => void;
  readonly onClose: () => void;
}

export const BotNameForm = (props: BotNameFormProps) => {
  const [draft, setDraft] = createDraft(() => props.name);
  const save = (): void => {
    props.onRename(draft().trim());
    props.onClose();
  };
  return (
    <div class={styles['name']}>
      <LabelledField title="Give a name:">
        <TextField
          type="text"
          label="Name of the bot"
          text={draft()}
          longestText={LONGEST_NAME}
          onInput={setDraft}
          onEnter={save}
        />
      </LabelledField>
      <div class={styles['buttons']}>
        <PushButton onPress={props.onClose}>Cancel</PushButton>
        <PushButton isMainAction isDisabled={draft().trim() === ''} onPress={save}>
          Save
        </PushButton>
      </div>
    </div>
  );
};
