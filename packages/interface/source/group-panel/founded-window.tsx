import { createMemo, For, Show } from 'solid-js';
import { readTextPieces } from '../linked-text/read-text-pieces.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { PushButton } from '../push-button/push-button.tsx';
import type { GroupControls } from '../group-controls.ts';
import styles from './founded-window.module.css';
import type { GroupWord } from '../group-words/group-words.ts';

interface FoundedWindowProps {
  readonly controls: GroupControls;
  readonly word: GroupWord;
}

const FOUNDED_TEXT =
  'You have now successfully created your Group. You find its details by clicking its badge in your profile.';

const FOUNDED_RULES: WindowRules = { size: [358, 381], place: 'center', margins: [33, 0, 3] };

export const FoundedWindow = (props: FoundedWindowProps) => {
  const pieces = createMemo(() => readTextPieces(props.word('group.created.info', FOUNDED_TEXT)));
  return (
    <Panel
      title={props.word('group.created.title', "Welcome to your Group's Homeroom!")}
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
        <PushButton onPress={props.controls.openGroup.forgetFounded}>
          {props.word('group.created.ok', 'Understood!')}
        </PushButton>
      </div>
    </Panel>
  );
};
