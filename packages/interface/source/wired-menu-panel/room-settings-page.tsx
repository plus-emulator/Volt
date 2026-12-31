import { isRoomOwner, type WiredRoomSettings } from '@volt/world';
import { lazy, Loading, onSettled, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { useWiredTexts } from '../wired-texts.tsx';
import { AccountPreferences } from './account-preferences.tsx';
import { EVERYONE, GROUPS, hasBit, listImplied } from './audiences.ts';
import { AudienceSlot } from './audience-slot.tsx';
import { RoomReloading } from './room-reloading.tsx';
import styles from './room-settings-page.module.css';
import { TimeZoneSlot } from './time-zone-slot.tsx';
import type { WiredPageProps } from './wired-page-props.ts';
import parts from './wired-parts.module.css';

const SandboxFurniture = lazy(() => import('./sandbox-furniture.tsx'), { export: 'SandboxFurniture' });

const SANDBOX_PERMISSION = 'catalog.self_donation';
const UNKNOWN_SETTINGS: WiredRoomSettings = { changers: 0, readers: 0, timeZone: '' };

export const RoomSettingsPage = (props: WiredPageProps) => {
  const text = useWiredTexts();
  const { chests, commands, menu, preferences, room } = props.controls;
  const settings = followSource(menu, ({ content }) => content.roomSettings ?? UNKNOWN_SETTINGS);
  const isOwner = followSource(room, isRoomOwner);
  const canFillSandbox = followSource(chests.player, ({ permissions }) => permissions.has(SANDBOX_PERMISSION));
  const change = (wanted: Partial<WiredRoomSettings>): void =>
    commands.changeRoomSettings({ ...settings(), ...wanted });
  onSettled(commands.requestRoomSettings);
  return (
    <div class={styles['page']}>
      <h4 class={[parts['heading'], styles['wide']]}>{text('wiredmenu.settings.room_settings')}</h4>
      <AudienceSlot
        title={text('wiredmenu.settings.room_settings.modify_rights')}
        audiences={GROUPS}
        chosen={settings().changers}
        implied={listImplied(settings().changers)}
        canChange={isOwner()}
        onChange={(changers) => change({ changers })}
      />
      <AudienceSlot
        title={text('wiredmenu.settings.room_settings.read_rights')}
        audiences={[EVERYONE, ...GROUPS]}
        chosen={settings().readers}
        implied={[
          ...listImplied(settings().readers),
          ...GROUPS.filter((group) => hasBit(settings().changers, group)),
          ...listImplied(settings().changers),
        ]}
        canChange={isOwner()}
        onChange={(readers) => change({ readers })}
      />
      <TimeZoneSlot chosen={settings().timeZone} canChange={isOwner()} onChange={(timeZone) => change({ timeZone })} />
      <RoomReloading controls={props.controls} />
      <AccountPreferences controls={preferences} />
      <Show when={canFillSandbox()}>
        <div class={styles['wide']}>
          <Loading>
            <SandboxFurniture controls={chests} />
          </Loading>
        </div>
      </Show>
    </div>
  );
};
