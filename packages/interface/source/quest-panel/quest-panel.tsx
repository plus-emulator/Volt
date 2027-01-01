import { createMemo, For, onSettled, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { WindowRules } from '../panel/window-rules.ts';
import { QuestEntry } from '../quest-entry/quest-entry.tsx';
import scrollStyles from '../steady-scrollbar/steady-scrollbar.module.css';
import { useWindowTexts } from '../window-texts.tsx';
import { ClubNote } from '../club-note/club-note.tsx';
import styles from './quest-panel.module.css';
import type { ProgressPanelProps } from '../progress-window/progress-panel-props.ts';
import { ProgressWindow } from '../progress-window/progress-window.tsx';

const QUEST_RULES: WindowRules = { size: [512, 448], place: 'center', margins: [43, 8, 6] };

export const QuestPanel = (props: ProgressPanelProps) => {
  const { player } = props.controls;
  const { commands, loadQuestDescriber, progress } = props.controls.progress;
  const categories = followSource(progress, (source) => source.questCategories);
  const describer = createMemo(() => loadQuestDescriber());
  const text = useWindowTexts();
  onSettled(commands.requestQuests);
  return (
    <ProgressWindow title={text('quests.list.caption')} rules={QUEST_RULES} onClose={props.onClose}>
      <div class={[styles['entries'], scrollStyles['steady']]}>
        <Show when={categories()} fallback={<p>Loading the quests…</p>}>
          {(listed) => (
            <For each={listed()} keyed={({ name }) => name} fallback={<p>{text('quests.list.no_quests')}</p>}>
              {(category) => (
                <QuestEntry
                  categoryName={category().name}
                  quest={category().quest}
                  describe={describer()}
                  controls={props.controls}
                />
              )}
            </For>
          )}
        </Show>
      </div>
      <div class={styles['note']}>
        <ClubNote player={player} links={props.controls.links} />
      </div>
    </ProgressWindow>
  );
};
