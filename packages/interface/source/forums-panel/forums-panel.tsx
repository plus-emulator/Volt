import { createSignal, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { createMessageDraft } from './create-message-draft.ts';
import { ForumBrowser } from './forum-browser.tsx';
import type { ForumsPanelProps } from './forums-panel-props.ts';
import styles from './forums-panel.module.css';
import { type Corner, SideWindows } from './side-windows.tsx';

const FORUMS_RULES: WindowRules = {
  size: [552, 565],
  place: ['center', 100],
  margins: [33, 0, 3],
  resize: { width: [400], height: [525] },
  isKeptInside: true,
};

export const ForumsPanel = (props: ForumsPanelProps) => {
  loadPanelArt('forums', 'groups');
  const readText = useWindowTexts();
  const { commands, openForum, openHelp } = props.groups.forums;
  const draft = createMessageDraft();
  const forum = followSource(openForum, (source) => (source.threadPage ? source.forum : undefined));
  const [corner, setCorner] = createSignal<Corner>({ x: 0, y: 0 });
  const [settledGroupId, setSettledGroupId] = createSignal<number>();
  let content: HTMLElement | undefined;
  const measureCorner = (): void => {
    const box = content?.closest('section')?.getBoundingClientRect();
    if (box) setCorner({ x: box.right, y: box.top });
  };
  const change = (): void => {
    measureCorner();
    setSettledGroupId(forum()?.groupId);
  };
  return (
    <>
      <Panel
        title={readText('groupforum.view.window_title')}
        rules={FORUMS_RULES}
        onHelp={openHelp}
        onClose={commands.close}
      >
        <div
          ref={(element) => {
            content = element;
          }}
          class={styles['forums']}
        >
          <ForumBrowser {...props} forum={forum()} draft={draft} onWrite={measureCorner} onChangeRules={change} />
        </div>
      </Panel>
      <Show when={forum()}>
        {(shown) => (
          <SideWindows
            {...props}
            forum={shown()}
            draft={draft}
            corner={corner()}
            isSettling={settledGroupId() === shown().groupId}
            onSettled={() => setSettledGroupId(undefined)}
          />
        )}
      </Show>
    </>
  );
};
