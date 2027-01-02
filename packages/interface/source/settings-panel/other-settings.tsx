import { KEYBOARD_LAYOUTS, type OnlineNotice } from '@volt/world';
import { For, Show } from 'solid-js';
import { CheckField } from '../check-field/check-field.tsx';
import type { Contributions } from '../contributions.ts';
import { followSource } from '../follow-source.ts';
import { PlacedParts } from '../placed-parts/placed-parts.tsx';
import type { PreferenceControls } from '../preference-controls.ts';
import { SelectField } from '../select-field/select-field.tsx';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './other-settings.module.css';
import { ScreenWarningField } from './screen-warning-field.tsx';
import { SettingsFrame } from './settings-frame.tsx';
import { ThemeField } from './theme-field.tsx';

interface OtherSettingsProps {
  readonly controls: PreferenceControls;
  readonly contributions: Contributions;
  readonly onClose: () => void;
}

const NO_PLACE = {};
const ONLINE_NOTICES: readonly (readonly [OnlineNotice, WindowTextKey])[] = [
  ['everyone', 'memenu.settings.other.friend.online.notification.0'],
  ['relationships', 'memenu.settings.other.friend.online.notification.1'],
  ['nobody', 'memenu.settings.other.friend.online.notification.2'],
];

const OfficialFields = (props: Pick<OtherSettingsProps, 'controls'>) => {
  const { clickThrough, commands, preferences } = props.controls;
  const isIgnoringInvitations = followSource(preferences, (source) => source.isIgnoringInvitations);
  const isCameraStill = followSource(preferences, (source) => source.isCameraStill);
  const onlineNotice = followSource(preferences, (source) => source.onlineNotice);
  const keyboardLayout = followSource(preferences, (source) => source.keyboardLayout);
  const readText = useWindowTexts();
  return (
    <>
      <CheckField
        title={readText('memenu.settings.other.ignore.room.invites')}
        isChecked={isIgnoringInvitations()}
        onChange={commands.ignoreInvitations}
      />
      <CheckField
        title={readText('memenu.settings.other.disable.room.camera.follow')}
        isChecked={isCameraStill()}
        onChange={commands.keepCameraStill}
      />
      <CheckField
        title={readText('memenu.settings.other.avatar.clickthrough')}
        isChecked={clickThrough.isOn()}
        onChange={clickThrough.turn}
      />
      <ScreenWarningField controls={props.controls} />
      <SelectField
        title={readText('memenu.settings.other.friend.online.notification.title')}
        options={ONLINE_NOTICES.map(([value, key]) => ({ value, title: readText(key) }))}
        value={onlineNotice()}
        onChange={commands.chooseOnlineNotice}
      />
      <SelectField
        title={readText('memenu.settings.other.keyboard_layout')}
        options={KEYBOARD_LAYOUTS.map((value) => ({
          value,
          title: readText(`memenu.settings.other.keyboard_layout.${value}`),
        }))}
        value={keyboardLayout()}
        onChange={commands.chooseKeyboardLayout}
      />
    </>
  );
};

const OwnFields = (props: Pick<OtherSettingsProps, 'controls' | 'contributions'>) => {
  const { arrowWalking, commands, preferences, theme } = props.controls;
  const isHiddenFromWired = followSource(preferences, ({ wired }) => wired.isWiredWhisperDisabled);
  const settings = followSource(props.contributions.settings, ({ entries }) => entries);
  const readText = useWindowTexts();
  return (
    <>
      <CheckField title="Walk with the arrow keys" isChecked={arrowWalking.isOn()} onChange={arrowWalking.turn} />
      <CheckField
        title={readText('memenu.settings.wired_whisper_read_disable')}
        isChecked={isHiddenFromWired()}
        onChange={(isWiredWhisperDisabled) => commands.changeWired({ isWiredWhisperDisabled })}
      />
      <Show when={theme.themeIds.length > 1}>
        <ThemeField controls={theme} />
      </Show>
      <For each={settings()}>
        {({ isOn, onChange, title }) => <CheckField title={title} isChecked={isOn()} onChange={onChange} />}
      </For>
      <PlacedParts parts={props.contributions.parts.settings} place={NO_PLACE} />
    </>
  );
};

export const OtherSettings = (props: OtherSettingsProps) => {
  const readText = useWindowTexts();
  return (
    <SettingsFrame name="other" title={readText('widget.memenu.other.settings.title')} onClose={props.onClose}>
      <div class={styles['fields']}>
        <OfficialFields controls={props.controls} />
        <OwnFields controls={props.controls} contributions={props.contributions} />
      </div>
    </SettingsFrame>
  );
};
