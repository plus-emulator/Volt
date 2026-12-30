import type { GroupDraft } from '@volt/world';
import type { GroupWord } from '../group-words/group-words.ts';
import { LongTextField } from '../text-field/long-text-field.tsx';
import { TextField } from '../text-field/text-field.tsx';
import styles from './identity-step.module.css';

interface GroupIdentityFieldsProps {
  readonly draft: GroupDraft;
  readonly word: GroupWord;
  readonly onChange: (change: Partial<GroupDraft>) => void;
}

const LONGEST_NAME = 29;
const LONGEST_DESCRIPTION = 254;

export const GroupIdentityFields = (props: GroupIdentityFieldsProps) => (
  <>
    <b class={styles['nameLabel']}>{props.word('group.edit.name', 'Name of Your Group:')}</b>
    <div class={styles['name']}>
      <TextField
        type="text"
        label={props.word('group.edit.name', 'Name of Your Group:')}
        text={props.draft.name}
        longestText={LONGEST_NAME}
        onInput={(name) => props.onChange({ name })}
      />
    </div>
    <b class={styles['descriptionLabel']}>{props.word('group.edit.desc', 'Give Your Group a Description')}</b>
    <div class={styles['description']}>
      <LongTextField
        label={props.word('group.edit.desc', 'Give Your Group a Description')}
        text={props.draft.description}
        longestText={LONGEST_DESCRIPTION}
        onInput={(description) => props.onChange({ description })}
      />
    </div>
  </>
);
