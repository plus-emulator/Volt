import type { ChestDisplay } from '@volt/world';
import { createSignal, Show } from 'solid-js';
import { ButtonRow } from '../button-row/button-row.tsx';
import { CheckField } from '../check-field/check-field.tsx';
import { type KeyedOption, nameOptions } from '../name-options.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { SelectField } from '../select-field/select-field.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { ChestNameFields } from './chest-name-fields.tsx';
import type { ChestPageProps } from './chest-page-props.ts';
import styles from './chest-panel.module.css';
import { PreviewFields } from './preview-fields.tsx';
import { WiredUpgrade } from './wired-upgrade.tsx';

const LID_MODES: readonly KeyedOption<number>[] = [
  { value: 0, title: 'wiredchests.settings.appearance.state.0' },
  { value: 1, title: 'wiredchests.settings.appearance.state.1' },
  { value: 2, title: 'wiredchests.settings.appearance.state.2' },
  { value: 3, title: 'wiredchests.settings.appearance.state.3' },
];

export const ChestSettingsForm = (props: ChestPageProps) => {
  const readText = useWindowTexts();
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
        title={readText('wiredchests.settings.access.open')}
        isChecked={draft().canEveryoneOpen}
        onChange={(canEveryoneOpen) => change({ canEveryoneOpen })}
      />
      <CheckField
        title={readText('wiredchests.settings.access.donate')}
        isChecked={draft().canEveryoneDonate}
        onChange={(canEveryoneDonate) => change({ canEveryoneDonate })}
      />
      <SelectField
        title={readText('wiredchests.settings.appearance.state')}
        options={nameOptions(LID_MODES, readText)}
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
