import type { ForumAudience } from '@volt/world';
import { RadioField } from '../radio-field/radio-field.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { isWider } from './fit-rules.ts';
import styles from './rules-window.module.css';

interface AudienceFieldProps {
  readonly title: string;
  readonly audiences: readonly ForumAudience[];
  readonly widest?: ForumAudience;
  readonly value: ForumAudience;
  readonly onChange: (audience: ForumAudience) => void;
}

const AUDIENCE_KEYS = {
  everyone: 'groupforum.permissions.option_all',
  members: 'groupforum.permissions.option_group_members',
  administrators: 'groupforum.permissions.option_group_admins',
  owner: 'groupforum.permissions.option_owner',
} as const;

export const AudienceField = (props: AudienceFieldProps) => {
  const readText = useWindowTexts();
  return (
    <div class={styles['audience']}>
      <RadioField
        title={props.title}
        options={props.audiences.map((audience) => ({
          value: audience,
          title: readText(AUDIENCE_KEYS[audience]),
          isDisabled: isWider(audience, props.widest ?? 'everyone'),
        }))}
        value={props.value}
        onChange={props.onChange}
      />
    </div>
  );
};
