import type { GroupDraft } from '@volt/world';
import type { TextReader } from '../window-texts.tsx';
import { LongTextField } from '../text-field/long-text-field.tsx';
import { TextField } from '../text-field/text-field.tsx';
import styles from './identity-step.module.css';

interface GroupIdentityFieldsProps {
  readonly draft: GroupDraft;
  readonly word: TextReader;
  readonly onChange: (change: Partial<GroupDraft>) => void;
}

const LONGEST_NAME = 29;
const LONGEST_DESCRIPTION = 254;

export const GroupIdentityFields = (props: GroupIdentityFieldsProps) => (
  <>
    <b class={styles['nameLabel']}>{props.word('group.edit.name')}</b>
    <div class={styles['name']}>
      <TextField
        type="text"
        label={props.word('group.edit.name')}
        text={props.draft.name}
        longestText={LONGEST_NAME}
        onInput={(name) => props.onChange({ name })}
      />
    </div>
    <b class={styles['descriptionLabel']}>{props.word('group.edit.desc')}</b>
    <div class={styles['description']}>
      <LongTextField
        label={props.word('group.edit.desc')}
        text={props.draft.description}
        longestText={LONGEST_DESCRIPTION}
        onInput={(description) => props.onChange({ description })}
      />
    </div>
  </>
);
