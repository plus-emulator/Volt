import { createUniqueId, For, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { WiredTextKey } from '../window-text-keys/wired-text-keys.ts';
import { useWiredTexts } from '../wired-texts.tsx';
import styles from './box-menu.module.css';

export interface BoxCommand {
  readonly name: WiredTextKey;
  readonly hint?: WiredTextKey;
  readonly isDisabled?: boolean;
  readonly isChecked?: boolean;
  readonly hasRuler?: boolean;
  readonly run: () => void;
}

const describePressed = (isChecked: boolean | undefined) =>
  isChecked === undefined ? undefined : isChecked ? 'true' : 'false';

export const BoxMenu = (props: { readonly commands: readonly BoxCommand[] }) => {
  const text = useWiredTexts();
  const menuId = createUniqueId();
  const describeHint = (hint: WiredTextKey | undefined) => hint && text(hint);
  return (
    <>
      <button
        class={styles['opener']}
        type="button"
        aria-label={text('wiredfurni.params.menu')}
        title={text('wiredfurni.params.menu')}
        popovertarget={menuId}
      >
        <ArtIcon name="box-menu" title="≡" />
      </button>
      <div id={menuId} class={styles['menu']} popover="auto">
        <For each={props.commands} keyed={({ name }) => name}>
          {(command) => (
            <>
              <Show when={command().hasRuler}>
                <div class={styles['spacer']} />
              </Show>
              <button
                class={styles['item']}
                type="button"
                popovertarget={menuId}
                popovertargetaction={command().isChecked === undefined ? 'hide' : 'show'}
                title={describeHint(command().hint)}
                aria-pressed={describePressed(command().isChecked)}
                disabled={command().isDisabled}
                onClick={() => command().run()}
              >
                <Show when={command().isChecked !== undefined}>
                  <span class={styles['check']} />
                </Show>
                {text(command().name)}
              </button>
            </>
          )}
        </For>
      </div>
    </>
  );
};
