import { isRoomOwner, type WiredRoomSettings } from '@volt/world';
import { lazy, Loading, onSettled, Show } from 'solid-js';
import { CheckField } from '../check-field/check-field.tsx';
import { followSource } from '../follow-source.ts';
import { SelectField, type SelectOption } from '../select-field/select-field.tsx';
import { AudienceFields } from './audience-fields.tsx';
import { RoomReloading } from './room-reloading.tsx';
import styles from './wired-menu-panel.module.css';
import type { WiredPageProps } from './wired-page-props.ts';

const SandboxFurniture = lazy(() => import('./sandbox-furniture.tsx'), { export: 'SandboxFurniture' });

const SANDBOX_PERMISSION = 'catalog.self_donation';
const TIME_ZONES: readonly SelectOption<string>[] = [
  { value: '', title: 'The time of the hotel' },
  ...Intl.supportedValuesOf('timeZone').map((zone) => ({ value: zone, title: zone.replaceAll('_', ' ') })),
];

export const RoomSettingsPage = (props: WiredPageProps) => {
  const { chests, commands, menu, preferences, room } = props.controls;
  const settings = followSource(menu, ({ content }) => content.roomSettings);
  const isOwner = followSource(room, isRoomOwner);
  const isPlayTest = followSource(preferences.preferences, ({ wired }) => wired.isWiredPlayTest);
  const canFillSandbox = followSource(chests.player, ({ permissions }) => permissions.has(SANDBOX_PERMISSION));
  const change = (wanted: Partial<WiredRoomSettings>): void => {
    const current = settings();
    if (current) commands.changeRoomSettings({ ...current, ...wanted });
  };
  onSettled(commands.requestRoomSettings);
  return (
    <div class={styles['scroll']}>
      <Show when={settings()} fallback={<p class={styles['text']}>Loading the settings…</p>}>
        {(shown) => (
          <>
            <AudienceFields settings={shown()} canChange={isOwner()} onChange={change} />
            <SelectField
              title="Time that Wired uses"
              options={TIME_ZONES}
              value={shown().timeZone}
              isDisabled={!isOwner()}
              onChange={(timeZone) => change({ timeZone })}
            />
          </>
        )}
      </Show>
      <RoomReloading controls={props.controls} />
      <h3 class={styles['heading']}>Only for you</h3>
      <CheckField
        title="Play test: Wired treats me as a visitor"
        isChecked={isPlayTest()}
        onChange={preferences.switchPlayTest}
      />
      <Show when={canFillSandbox()}>
        <Loading>
          <SandboxFurniture controls={chests} />
        </Loading>
      </Show>
    </div>
  );
};
