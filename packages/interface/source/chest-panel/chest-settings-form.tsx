import type { ChestDisplay } from '@volt/world';
import { createSignal, Show } from 'solid-js';
import { ButtonRow } from '../button-row/button-row.tsx';
import { CheckField } from '../check-field/check-field.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { SelectField, type SelectOption } from '../select-field/select-field.tsx';
import { ChestNameFields } from './chest-name-fields.tsx';
import type { ChestPageProps } from './chest-page-props.ts';
import styles from './chest-panel.module.css';
import { PreviewFields } from './preview-fields.tsx';
import { WiredUpgrade } from './wired-upgrade.tsx';

const LID_MODES: readonly SelectOption<number>[] = [
  { value: 0, title: 'Open when someone looks inside' },
  { value: 1, title: 'Always open' },
  { value: 2, title: 'Always closed' },
  { value: 3, title: 'As Wired says' },
];

export const ChestSettingsForm = (props: ChestPageProps) => {
  const [changes, setChanges] = createSignal<Partial<ChestDisplay>>({});
  const draft = (): ChestDisplay => ({ ...props.settings, ...changes() });
  const change = (wanted: Partial<ChestDisplay>): void => {
    setChanges((previous) => ({ ...previous, ...wanted }));
  };
  const save = (isWired: boolean): void =>
    props.controls.commands.changeSettings(props.chest.furnitureId, { ...draft(), isWired });
  return (
    <div class={styles['fields']}>
      <ChestNameFields settings={draft()} onChange={change} />
      <CheckField
        title="Everyone can look inside"
        isChecked={draft().canEveryoneOpen}
        onChange={(canEveryoneOpen) => change({ canEveryoneOpen })}
      />
      <CheckField
        title="Everyone can donate"
        isChecked={draft().canEveryoneDonate}
        onChange={(canEveryoneDonate) => change({ canEveryoneDonate })}
      />
      <SelectField
        title="The lid is"
        options={LID_MODES}
        value={draft().lidMode}
        onChange={(lidMode) => change({ lidMode })}
      />
      <Show when={props.chest.kind === 'furniture'}>
        <PreviewFields settings={draft()} onChange={change} />
      </Show>
      <ButtonRow>
        <PushButton isMainAction onPress={() => save(props.settings.isWired)}>
          Save
        </PushButton>
      </ButtonRow>
      <WiredUpgrade {...props} onUpgrade={() => save(true)} />
    </div>
  );
};
