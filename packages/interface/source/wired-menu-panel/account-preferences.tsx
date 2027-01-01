import type { WiredPreferences } from '@volt/world';
import { For } from 'solid-js';
import { CheckField } from '../check-field/check-field.tsx';
import { followSource } from '../follow-source.ts';
import type { PreferenceControls } from '../preference-controls.ts';
import { useWiredTexts } from '../wired-texts.tsx';
import { findWiredStyle, USUAL_STYLE } from '../wired-styles.ts';
import { listWiredStyles } from './list-wired-styles.ts';
import styles from './room-settings-page.module.css';
import parts from './wired-parts.module.css';
import { WiredSelect } from '../wired-select/wired-select.tsx';

const OPTIONS = [
  { name: 'hasWiredMenu', textKey: 'toolbar' },
  { name: 'hasWiredInspector', textKey: 'inspect_button' },
  { name: 'isWiredPlayTest', textKey: 'playtest' },
  { name: 'hasEveryWiredNotice', textKey: 'show_all_errors' },
] as const satisfies readonly { readonly name: keyof WiredPreferences; readonly textKey: string }[];

export const AccountPreferences = (props: { readonly controls: PreferenceControls }) => {
  const text = useWiredTexts();
  const wired = followSource(props.controls.preferences, (preferences) => preferences.wired);
  return (
    <>
      <h4 class={[parts['heading'], styles['wide'], styles['preferences']]}>
        {text('wiredmenu.settings.preferences')}
      </h4>
      <div class={[parts['slot'], styles['options']]}>
        <h5 class={styles['title']}>{text('wiredmenu.settings.preferences.general')}</h5>
        <For each={OPTIONS}>
          {({ name, textKey }) => (
            <CheckField
              title={text(`wiredmenu.settings.preferences.${textKey}`)}
              isChecked={wired()[name]}
              onChange={(isChecked) => props.controls.commands.changeWired({ [name]: isChecked })}
            />
          )}
        </For>
      </div>
      <div class={[parts['slot'], styles['choice']]}>
        <h5 class={styles['title']}>{text('wiredmenu.settings.preferences.wired_style')}</h5>
        <WiredSelect
          title={text('wiredmenu.settings.preferences.wired_style')}
          options={listWiredStyles(text)}
          value={findWiredStyle(wired().wiredStyle) ? wired().wiredStyle : USUAL_STYLE}
          onChange={(wiredStyle) => props.controls.commands.changeWired({ wiredStyle })}
        />
      </div>
    </>
  );
};
