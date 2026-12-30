import { createSignal } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { createDraft } from '../create-draft.ts';
import { LongTextField } from '../text-field/long-text-field.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './avatar-card.module.css';

const LONGEST_MOTTO = 38;

interface MottoFieldProps {
  readonly motto: string;
  readonly onChange: (motto: string) => void;
}

export const MottoField = (props: MottoFieldProps) => {
  const readText = useWindowTexts();
  const [draft, setDraft] = createDraft(() => props.motto);
  const [isUnsent, setUnsent] = createSignal(false);
  const write = (text: string): void => {
    setUnsent(true);
    setDraft(text);
  };
  const send = (): void => {
    const motto = draft().trim();
    if (isUnsent() && motto !== props.motto) props.onChange(motto);
    setUnsent(false);
  };
  return (
    <div class={styles['ownMotto']} data-unsent={isUnsent() ? '' : undefined}>
      <span class={styles['pen']}>
        <ArtIcon name="pen" title="" />
      </span>
      <LongTextField
        label={readText('infostand.motto.change')}
        hint={readText('infostand.motto.change')}
        text={draft()}
        longestText={LONGEST_MOTTO}
        onInput={write}
        onFinish={send}
      />
    </div>
  );
};
