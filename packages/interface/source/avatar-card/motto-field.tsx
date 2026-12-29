import { ArtIcon } from '../art-icon/art-icon.tsx';
import { createDraft } from '../create-draft.ts';
import { TextField } from '../text-field/text-field.tsx';
import styles from './avatar-card.module.css';

const LONGEST_MOTTO = 38;

interface MottoFieldProps {
  readonly motto: string;
  readonly onChange: (motto: string) => void;
}

export const MottoField = (props: MottoFieldProps) => {
  const [draft, setDraft] = createDraft(() => props.motto);
  let hasUnsentText = false;
  const write = (text: string): void => {
    hasUnsentText = true;
    setDraft(text);
  };
  const send = (): void => {
    const motto = draft().trim();
    if (hasUnsentText && motto !== props.motto) props.onChange(motto);
    hasUnsentText = false;
  };
  return (
    <div class={styles['ownMotto']}>
      <span class={styles['pen']}>
        <ArtIcon name="pen" title="" />
      </span>
      <TextField
        type="text"
        label="Update your motto..."
        text={draft()}
        longestText={LONGEST_MOTTO}
        onInput={write}
        onEnter={send}
        onLeave={send}
      />
      <span class={styles['length']}>
        {draft().length}/{LONGEST_MOTTO}
      </span>
    </div>
  );
};
