import { FORUM_AUDIENCES, type ForumRules } from '@volt/world';
import { useWindowTexts } from '../window-texts.tsx';
import { AudienceField } from './audience-field.tsx';

interface RulesFieldsProps {
  readonly rules: ForumRules;
  readonly onChange: (changed: Partial<ForumRules>) => void;
}

const READERS = ['everyone', 'members', 'administrators'] as const;
const MODERATORS = ['administrators', 'owner'] as const;

export const RulesFields = (props: RulesFieldsProps) => {
  const readText = useWindowTexts();
  return (
    <>
      <AudienceField
        title={readText('groupforum.permissions.read_label')}
        audiences={READERS}
        value={props.rules.readers}
        onChange={(readers) => props.onChange({ readers })}
      />
      <AudienceField
        title={readText('groupforum.permissions.post_message_label')}
        audiences={FORUM_AUDIENCES}
        widest={props.rules.readers}
        value={props.rules.repliers}
        onChange={(repliers) => props.onChange({ repliers })}
      />
      <AudienceField
        title={readText('groupforum.permissions.post_thread_label')}
        audiences={FORUM_AUDIENCES}
        widest={props.rules.repliers}
        value={props.rules.starters}
        onChange={(starters) => props.onChange({ starters })}
      />
      <AudienceField
        title={readText('groupforum.permissions.moderate_label')}
        audiences={MODERATORS}
        value={props.rules.moderators}
        onChange={(moderators) => props.onChange({ moderators })}
      />
    </>
  );
};
