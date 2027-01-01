import type { GroupDraft } from '@volt/world';
import { useWindowTexts } from '../window-texts.tsx';
import { LongTextField } from '../text-field/long-text-field.tsx';
import { TextField } from '../text-field/text-field.tsx';
import styles from './identity-step.module.css';

interface GroupIdentityFieldsProps {
  readonly draft: GroupDraft;
  readonly onChange: (change: Partial<GroupDraft>) => void;
}

const LONGEST_NAME = 29;
const LONGEST_DESCRIPTION = 254;

export const GroupIdentityFields = (props: GroupIdentityFieldsProps) => {
  const readText = useWindowTexts();
  return (
    <>
      <b class={styles['nameLabel']}>{readText('group.edit.name')}</b>
      <div class={styles['name']}>
        <TextField
          type="text"
          label={readText('group.edit.name')}
          text={props.draft.name}
          longestText={LONGEST_NAME}
          onInput={(name) => props.onChange({ name })}
        />
      </div>
      <b class={styles['descriptionLabel']}>{readText('group.edit.desc')}</b>
      <div class={styles['description']}>
        <LongTextField
          label={readText('group.edit.desc')}
          text={props.draft.description}
          longestText={LONGEST_DESCRIPTION}
          onInput={(description) => props.onChange({ description })}
        />
      </div>
    </>
  );
};
