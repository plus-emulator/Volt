import { FORUM_AUDIENCES, type ForumAudience, type ForumRules } from '@volt/world';
import { createSignal } from 'solid-js';
import { ButtonRow } from '../button-row/button-row.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { RadioField } from '../radio-field/radio-field.tsx';
import type { SelectOption } from '../select-field/select-field.tsx';
import { type TextReader, useWindowTexts } from '../window-texts.tsx';
import { describeAudience } from './describe-audience.ts';
import styles from './forums-panel.module.css';

interface RulesFormProps {
  readonly rules: ForumRules;
  readonly onSave: (rules: ForumRules) => void;
  readonly onLeave: () => void;
}

const listAudiences = (readText: TextReader, widest: ForumAudience): readonly SelectOption<ForumAudience>[] =>
  FORUM_AUDIENCES.slice(FORUM_AUDIENCES.indexOf(widest)).map((audience) => ({
    value: audience,
    title: describeAudience(readText, audience),
  }));

const chooseStricter = (first: ForumAudience, second: ForumAudience): ForumAudience =>
  FORUM_AUDIENCES.indexOf(first) > FORUM_AUDIENCES.indexOf(second) ? first : second;

const fitRules = (rules: ForumRules): ForumRules => {
  const repliers = chooseStricter(rules.readers, rules.repliers);
  return { ...rules, repliers, starters: chooseStricter(repliers, rules.starters) };
};

export const RulesForm = (props: RulesFormProps) => {
  const readText = useWindowTexts();
  const [rules, setRules] = createSignal(() => props.rules);
  const change = (changed: Partial<ForumRules>): void => {
    setRules((current) => fitRules({ ...current, ...changed }));
  };
  const save = (): void => {
    props.onSave(rules());
    props.onLeave();
  };
  return (
    <div class={styles['form']}>
      <RadioField
        title={readText('groupforum.permissions.read_label')}
        options={listAudiences(readText, 'everyone')}
        value={rules().readers}
        onChange={(readers) => change({ readers })}
      />
      <RadioField
        title={readText('groupforum.permissions.post_message_label')}
        options={listAudiences(readText, rules().readers)}
        value={rules().repliers}
        onChange={(repliers) => change({ repliers })}
      />
      <RadioField
        title={readText('groupforum.permissions.post_thread_label')}
        options={listAudiences(readText, rules().repliers)}
        value={rules().starters}
        onChange={(starters) => change({ starters })}
      />
      <RadioField
        title={readText('groupforum.permissions.moderate_label')}
        options={listAudiences(readText, 'administrators')}
        value={rules().moderators}
        onChange={(moderators) => change({ moderators })}
      />
      <ButtonRow>
        <PushButton onPress={() => props.onLeave()}>{readText('groupforum.settings.cancel')}</PushButton>
        <PushButton isMainAction onPress={save}>
          {readText('groupforum.settings.ok')}
        </PushButton>
      </ButtonRow>
    </div>
  );
};
