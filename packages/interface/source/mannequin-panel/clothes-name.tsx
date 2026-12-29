import { createDraft } from '../create-draft.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { TextField } from '../text-field/text-field.tsx';

interface ClothesNameProps {
  readonly name: string;
  readonly onRename: (name: string) => void;
}

const LONGEST_NAME = 50;

export const ClothesName = (props: ClothesNameProps) => {
  const [draft, setDraft] = createDraft(() => props.name);
  const rename = (): void => {
    if (draft() !== props.name) props.onRename(draft());
  };
  return (
    <>
      <TextField
        type="text"
        label="Name of these clothes"
        text={draft()}
        longestText={LONGEST_NAME}
        onInput={setDraft}
        onEnter={rename}
      />
      <PushButton isDisabled={draft() === props.name} onPress={rename}>
        Rename
      </PushButton>
    </>
  );
};
