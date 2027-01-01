import { createMemo, For, Show } from 'solid-js';
import { readTextPieces } from '../linked-text/read-text-pieces.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { LookButton } from '../look-button/look-button.tsx';
import type { GroupControls } from '../group-controls.ts';
import styles from './founded-window.module.css';
import { useWindowTexts } from '../window-texts.tsx';

interface FoundedWindowProps {
  readonly controls: GroupControls;
}

const FOUNDED_RULES: WindowRules = { size: [358, 381], place: 'center', margins: [33, 0, 3] };

export const FoundedWindow = (props: FoundedWindowProps) => {
  const readText = useWindowTexts();
  const pieces = createMemo(() => readTextPieces(readText('group.created.info')));
  return (
    <Panel
      title={readText('group.created.title')}
      rules={FOUNDED_RULES}
      onClose={props.controls.openGroup.forgetFounded}
    >
      <div class={styles['founded']}>
        <p class={styles['words']}>
          <For each={pieces()}>
            {(piece) => (
              <Show when={piece.isBold} fallback={piece.text}>
                <b>{piece.text}</b>
              </Show>
            )}
          </For>
        </p>
        <img class={styles['picture']} src={props.controls.locateImage('guilds/group_welcome_info.png')} alt="" />
        <LookButton look="thick" onPress={props.controls.openGroup.forgetFounded}>
          {readText('group.created.ok')}
        </LookButton>
      </div>
    </Panel>
  );
};
