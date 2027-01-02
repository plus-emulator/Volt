import type { RaidSettings } from '@volt/world';
import { CheckField } from '../check-field/check-field.tsx';
import { SelectField, type SelectOption } from '../select-field/select-field.tsx';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';
import { type TextReader, useWindowTexts } from '../window-texts.tsx';
import styles from './raid-protection-window.module.css';

interface RaidCardProps {
  readonly draft: RaidSettings;
  readonly onChange: (part: Partial<RaidSettings>) => void;
}

type Choices<Value> = readonly (readonly [value: Value, title: WindowTextKey])[];

const SENSITIVITIES: Choices<RaidSettings['sensitivity']> = [
  ['low', 'raid.protection.settings.sensitivity.low'],
  ['medium', 'raid.protection.settings.sensitivity.medium'],
  ['high', 'raid.protection.settings.sensitivity.high'],
];
const ACTIONS: Choices<RaidSettings['action']> = [
  ['kick', 'raid.protection.settings.action.kick'],
  ['ban', 'raid.protection.settings.action.temporary_ban'],
];
const GUARD_DURATIONS: Choices<number> = [
  [300, 'raid.protection.settings.duration.300'],
  [900, 'raid.protection.settings.duration.900'],
  [1800, 'raid.protection.settings.duration.1800'],
  [3600, 'raid.protection.settings.duration.3600'],
  [10_800, 'raid.protection.settings.duration.10800'],
];
const BAN_DURATIONS: Choices<number> = [
  ...GUARD_DURATIONS,
  [21_600, 'raid.protection.settings.duration.21600'],
  [43_200, 'raid.protection.settings.duration.43200'],
  [86_400, 'raid.protection.settings.duration.86400'],
  [259_200, 'raid.protection.settings.duration.259200'],
  [604_800, 'raid.protection.settings.duration.604800'],
];
const GUARD_THRESHOLDS: Choices<RaidSettings['guardSensitivity']> = [
  ['low', 'raid.protection.settings.guard.threshold.low'],
  ['medium', 'raid.protection.settings.guard.threshold.medium'],
  ['high', 'raid.protection.settings.guard.threshold.high'],
];

const nameChoices = <Value,>(choices: Choices<Value>, readText: TextReader): readonly SelectOption<Value>[] =>
  choices.map(([value, title]) => ({ value, title: readText(title) }));

const ProtectionFields = (props: RaidCardProps) => {
  const readText = useWindowTexts();
  return (
    <div class={styles['fields']}>
      <SelectField
        look="boxed"
        title={readText('raid.protection.settings.detection.label')}
        options={nameChoices(SENSITIVITIES, readText)}
        value={props.draft.sensitivity}
        isDisabled={!props.draft.isEnabled}
        onChange={(sensitivity) => props.onChange({ sensitivity })}
      />
      <SelectField
        look="boxed"
        title={readText('raid.protection.settings.action.label')}
        options={nameChoices(ACTIONS, readText)}
        value={props.draft.action}
        isDisabled={!props.draft.isEnabled}
        onChange={(action) => props.onChange({ action })}
      />
      <SelectField
        look="boxed"
        title={readText('raid.protection.settings.ban_duration')}
        options={nameChoices(BAN_DURATIONS, readText)}
        value={props.draft.banSeconds}
        isDisabled={!props.draft.isEnabled || props.draft.action === 'kick'}
        onChange={(banSeconds) => props.onChange({ banSeconds })}
      />
    </div>
  );
};

const GuardFields = (props: RaidCardProps) => {
  const readText = useWindowTexts();
  const isOff = () => !props.draft.isEnabled || !props.draft.isGuardEnabled;
  return (
    <div class={styles['fields']}>
      <SelectField
        look="boxed"
        title={readText('raid.protection.settings.guard.duration')}
        options={nameChoices(GUARD_DURATIONS, readText)}
        value={props.draft.guardSeconds}
        isDisabled={isOff()}
        onChange={(guardSeconds) => props.onChange({ guardSeconds })}
      />
      <SelectField
        look="boxed"
        title={readText('raid.protection.settings.guard.sensitivity')}
        options={nameChoices(GUARD_THRESHOLDS, readText)}
        value={props.draft.guardSensitivity}
        isDisabled={isOff()}
        onChange={(guardSensitivity) => props.onChange({ guardSensitivity })}
      />
    </div>
  );
};

export const ProtectionCard = (props: RaidCardProps) => {
  const readText = useWindowTexts();
  return (
    <section class={styles['card']}>
      <CheckField
        title={readText('raid.protection.settings.enabled')}
        isChecked={props.draft.isEnabled}
        onChange={(isEnabled) => props.onChange({ isEnabled })}
      />
      <hr class={styles['line']} />
      <ProtectionFields {...props} />
    </section>
  );
};

export const GuardCard = (props: RaidCardProps) => {
  const readText = useWindowTexts();
  return (
    <section class={styles['card']}>
      <CheckField
        title={readText('raid.protection.settings.guard.enabled')}
        isChecked={props.draft.isGuardEnabled}
        onChange={(isGuardEnabled) => props.onChange({ isGuardEnabled })}
      />
      <p class={styles['explanation']}>{readText('raid.protection.settings.guard.description')}</p>
      <GuardFields {...props} />
    </section>
  );
};
