import { createUniqueId, For } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { useFirstRoomTexts } from '../first-room-texts.ts';
import type { Landmark } from '../landmarks.ts';
import type { SettingsSection } from '../settings-panel/settings-frame.tsx';
import styles from './settings-menu.module.css';

const SECTIONS = [
  ['sound', 'widget.memenu.settings.audio'],
  ['chat', 'widget.memenu.settings.chat'],
  ['other', 'widget.memenu.settings.other'],
  ['words', 'word_filter.settings.title'],
] as const;

interface SettingsMenuProps {
  readonly openerClass: string | undefined;
  readonly onOpen: (section: SettingsSection) => void;
}

export const SettingsMenu = (props: SettingsMenuProps) => {
  const menuId = createUniqueId();
  const readText = useFirstRoomTexts();
  const title = () => readText('widget.memenu.settings');
  return (
    <>
      <button
        class={props.openerClass}
        data-part="purse-settings"
        type="button"
        data-landmark={'settings' satisfies Landmark}
        title={title()}
        popovertarget={menuId}
      >
        <ArtIcon name="settings" title={title()} />
      </button>
      <div id={menuId} class={styles['menu']} data-part="list" popover="auto">
        <For each={SECTIONS}>
          {([section, titleKey]) => (
            <button
              class={styles['item']}
              type="button"
              popovertarget={menuId}
              popovertargetaction="hide"
              onClick={() => props.onOpen(section)}
            >
              {readText(titleKey)}
            </button>
          )}
        </For>
      </div>
    </>
  );
};
