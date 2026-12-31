import { createUniqueId, For } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { WiredTextKey } from '../window-text-keys/wired-text-keys.ts';
import { useWiredTexts } from '../wired-texts.tsx';
import styles from './box-menu.module.css';

export interface BoxCommand {
  readonly name: WiredTextKey;
  readonly isDisabled?: boolean;
  readonly hasRuler?: boolean;
  readonly run: () => void;
}

export const BoxMenu = (props: { readonly commands: readonly BoxCommand[] }) => {
  const text = useWiredTexts();
  const menuId = createUniqueId();
  return (
    <>
      <button class={styles['opener']} type="button" aria-label="Menu" title="Menu" popovertarget={menuId}>
        <ArtIcon name="box-menu" title="≡" />
      </button>
      <div id={menuId} class={styles['menu']} popover="auto">
        <For each={props.commands} keyed={({ name }) => name}>
          {(command) => (
            <button
              class={styles['item']}
              type="button"
              popovertarget={menuId}
              popovertargetaction="hide"
              disabled={command().isDisabled}
              data-ruled={command().hasRuler ? '' : undefined}
              onClick={() => command().run()}
            >
              {text(command().name)}
            </button>
          )}
        </For>
      </div>
    </>
  );
};
