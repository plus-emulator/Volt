import { createDraft } from '../create-draft.ts';
import { TextField } from '../text-field/text-field.tsx';

const LONGEST_MOTTO = 38;

interface MottoFieldProps {
  readonly motto: string;
  readonly onChange: (motto: string) => void;
}

export const MottoField = (props: MottoFieldProps) => {
  const [draft, setDraft] = createDraft(() => props.motto);
  return (
    <TextField
      type="text"
      label="Update your motto…"
      text={draft()}
      longestText={LONGEST_MOTTO}
      onInput={setDraft}
      onEnter={() => props.onChange(draft().trim())}
    />
  );
};
