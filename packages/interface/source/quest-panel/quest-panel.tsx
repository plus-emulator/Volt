import type { QuestCategory } from '@volt/world';
import { createMemo, For, lazy, Loading, onSettled, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { QuestEntry } from '../quest-entry/quest-entry.tsx';
import scrollStyles from '../steady-scrollbar/steady-scrollbar.module.css';
import { useWindowTexts } from '../window-texts.tsx';
import { ClubNote } from '../club-note/club-note.tsx';
import styles from './quest-panel.module.css';
import type { ProgressPanelProps } from '../progress-window/progress-panel-props.ts';
import { ProgressWindow } from '../progress-window/progress-window.tsx';

const QUEST_RULES: WindowRules = { size: [512, 448], place: 'center', margins: [43, 8, 6] };

const SeasonalCalendar = lazy(() => import('../seasonal-calendar/seasonal-calendar.tsx'), {
  export: 'SeasonalCalendar',
});

interface QuestListProps extends ProgressPanelProps {
  readonly seasonalPrefix: string | undefined;
}

const ORDINARY_LIST = 'list';

const QuestList = (props: QuestListProps) => {
  const { player } = props.controls;
  const { commands, loadQuestDescriber, progress } = props.controls.progress;
  const categories = followSource(progress, (source) => source.questCategories);
  const isListed = ({ name }: QuestCategory): boolean =>
    props.seasonalPrefix === undefined || !name.startsWith(props.seasonalPrefix);
  const describer = createMemo(() => loadQuestDescriber());
  const text = useWindowTexts();
  onSettled(commands.requestQuests);
  return (
    <ProgressWindow title={text('quests.list.caption')} rules={QUEST_RULES} onClose={props.onClose}>
      <div class={[styles['entries'], scrollStyles['steady']]}>
        <Show when={categories()} fallback={<p>{text('generic.loading')}</p>}>
          {(listed) => (
            <For
              each={listed().filter(isListed)}
              keyed={({ name }) => name}
              fallback={<p>{text('quests.list.no_quests')}</p>}
            >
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

export const QuestPanel = (props: ProgressPanelProps) => {
  const { hasSeasonalCalendar, loadSettings } = props.controls.campaigns;
  const settings = createMemo(() => (hasSeasonalCalendar ? loadSettings() : undefined));
  const shownCalendar = () => (props.section === ORDINARY_LIST ? undefined : settings()?.seasonalCalendar);
  return (
    <Loading>
      <LoadedPanel when={shownCalendar()}>
        {(calendar) => <SeasonalCalendar {...props} settings={calendar()} />}
      </LoadedPanel>
      <Show when={!shownCalendar()}>
        <QuestList {...props} seasonalPrefix={settings()?.seasonalCalendar?.campaignPrefix} />
      </Show>
    </Loading>
  );
};
