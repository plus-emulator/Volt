import { createDraft } from '../create-draft.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { TextField } from '../text-field/text-field.tsx';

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
    <>
      <TextField
        type="text"
        label="Name of the bot"
        text={draft()}
        longestText={LONGEST_NAME}
        onInput={setDraft}
        onEnter={save}
      />
      <PushButton onPress={save}>Save</PushButton>
      <PushButton onPress={props.onClose}>Back</PushButton>
    </>
  );
};
