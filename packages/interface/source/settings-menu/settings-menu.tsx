import { createUniqueId, For } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import styles from './settings-menu.module.css';

const SECTIONS = [
  { section: 'audio', title: 'Audio settings' },
  { section: 'chat', title: 'Chat settings' },
  { section: 'other', title: 'Other settings' },
];

interface SettingsMenuProps {
  readonly openerClass: string | undefined;
  readonly onOpen: (section: string) => void;
}

export const SettingsMenu = (props: SettingsMenuProps) => {
  const menuId = createUniqueId();
  return (
    <>
      <button class={props.openerClass} type="button" title="Settings" popovertarget={menuId}>
        <ArtIcon name="settings" title="Settings" />
      </button>
      <div id={menuId} class={styles['menu']} popover="auto">
        <For each={SECTIONS}>
          {({ section, title }) => (
            <button
              class={styles['item']}
              type="button"
              popovertarget={menuId}
              popovertargetaction="hide"
              onClick={() => props.onOpen(section)}
            >
              {title}
            </button>
          )}
        </For>
      </div>
    </>
  );
};
