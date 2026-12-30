import { Match, Show, Switch } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { ForumBrowser } from './forum-browser.tsx';
import { ForumPage } from './forum-page.tsx';
import type { ForumsPanelProps } from './forums-panel-props.ts';
import styles from './forums-panel.module.css';
import { ThreadPage } from './thread-page.tsx';

const FORUMS_RULES: WindowRules = {
  size: [552, 565],
  place: ['center', 100],
  resize: { width: [400], height: [525] },
  isKeptInside: true,
};

export const ForumsPanel = (props: ForumsPanelProps) => {
  loadPanelArt('forums');
  const readText = useWindowTexts();
  const { commands, openForum } = props.groups.forums;
  const groupId = followSource(openForum, (source) => source.groupId);
  const forum = followSource(openForum, (source) => source.forum);
  const openThread = followSource(openForum, (source) => source.openThread);
  return (
    <Panel title={readText('groupforum.view.window_title')} rules={FORUMS_RULES} onClose={commands.close}>
      <div class={styles['forums']}>
        <Show when={groupId() !== undefined} fallback={<ForumBrowser groups={props.groups} />}>
          <Show when={forum()} fallback={<p>{readText('generic.loading')}</p>}>
            {(shown) => (
              <Switch fallback={<ForumPage {...props} forum={shown()} />}>
                <Match when={openThread()?.thread.id} keyed>
                  <Show when={openThread()}>{(open) => <ThreadPage {...props} forum={shown()} open={open()} />}</Show>
                </Match>
              </Switch>
            )}
          </Show>
        </Show>
      </div>
    </Panel>
  );
};
