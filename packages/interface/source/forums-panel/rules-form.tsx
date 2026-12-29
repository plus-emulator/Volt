import { FORUM_AUDIENCES, type ForumAudience, type ForumRules } from '@volt/world';
import { createSignal } from 'solid-js';
import { ButtonRow } from '../button-row/button-row.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { RadioField } from '../radio-field/radio-field.tsx';
import type { SelectOption } from '../select-field/select-field.tsx';
import { describeAudience } from './describe-audience.ts';
import styles from './forums-panel.module.css';

interface RulesFormProps {
  readonly rules: ForumRules;
  readonly onSave: (rules: ForumRules) => void;
  readonly onLeave: () => void;
}

const listAudiences = (widest: ForumAudience): readonly SelectOption<ForumAudience>[] =>
  FORUM_AUDIENCES.slice(FORUM_AUDIENCES.indexOf(widest)).map((audience) => {
    const name = describeAudience(audience);
    return { value: audience, title: name.charAt(0).toUpperCase() + name.slice(1) };
  });

const chooseStricter = (first: ForumAudience, second: ForumAudience): ForumAudience =>
  FORUM_AUDIENCES.indexOf(first) > FORUM_AUDIENCES.indexOf(second) ? first : second;

const fitRules = (rules: ForumRules): ForumRules => {
  const repliers = chooseStricter(rules.readers, rules.repliers);
  return { ...rules, repliers, starters: chooseStricter(repliers, rules.starters) };
};

export const RulesForm = (props: RulesFormProps) => {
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
        title="Who can read"
        options={listAudiences('everyone')}
        value={rules().readers}
        onChange={(readers) => change({ readers })}
      />
      <RadioField
        title="Who can reply"
        options={listAudiences(rules().readers)}
        value={rules().repliers}
        onChange={(repliers) => change({ repliers })}
      />
      <RadioField
        title="Who can start a thread"
        options={listAudiences(rules().repliers)}
        value={rules().starters}
        onChange={(starters) => change({ starters })}
      />
      <RadioField
        title="Who can pin, lock and hide"
        options={listAudiences('administrators')}
        value={rules().moderators}
        onChange={(moderators) => change({ moderators })}
      />
      <ButtonRow>
        <PushButton onPress={() => props.onLeave()}>Cancel</PushButton>
        <PushButton isMainAction onPress={save}>
          Save
        </PushButton>
      </ButtonRow>
    </div>
  );
};
