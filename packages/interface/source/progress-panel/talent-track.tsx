import type { TalentLevel, TalentTrackName } from '@volt/world';
import { createEffect, createMemo, createSignal, For, Show } from 'solid-js';
import type { LinkControls } from '../link-controls.ts';
import type { ProgressControls } from '../progress-controls.ts';
import scrollStyles from '../thin-scrollbar/thin-scrollbar.module.css';
import { TalentBeginning } from './talent-beginning.tsx';
import { TalentGoal } from './talent-goal.tsx';
import { TalentLevelCard } from './talent-level-card.tsx';
import { TalentProgress } from './talent-progress.tsx';
import styles from './talent-section.module.css';

interface TalentTrackProps {
  readonly trackName: TalentTrackName;
  readonly levels: readonly TalentLevel[];
  readonly controls: ProgressControls;
  readonly links: LinkControls;
  readonly onLeave: () => void;
  readonly onShowCitizenship: () => void;
}

const findOpenIndex = (levels: readonly TalentLevel[]): number =>
  Math.max(
    0,
    levels.findLastIndex(({ status }) => status === 'open'),
  );

const scrollToLevel = (track: HTMLElement | undefined, index: number): void => {
  if (!track) return;
  const shown = track.children[index === 0 ? 0 : index + 1];
  if (shown) shown.scrollIntoView({ block: 'nearest', inline: 'start' });
  else track.scrollLeft = track.scrollWidth;
};

const followOpenLevel = (props: TalentTrackProps) => {
  const [panorama, setPanorama] = createSignal<HTMLElement | undefined>(undefined, { ownedWrite: true });
  const openIndex = createMemo(() => findOpenIndex(props.levels));
  const showLevel = (index: number): void => scrollToLevel(panorama(), index);
  createEffect(
    () => [panorama(), props.trackName, openIndex()] as const,
    ([, , index]) => showLevel(index),
  );
  return { openIndex, setPanorama, showLevel };
};

export const TalentTrack = (props: TalentTrackProps) => {
  const { openIndex, setPanorama, showLevel } = followOpenLevel(props);
  const [goalCode, setGoalCode] = createSignal<string>();
  const goal = createMemo(() =>
    props.levels.flatMap(({ tasks }) => tasks).find(({ badgeCode }) => badgeCode === goalCode()),
  );
  return (
    <>
      <div class={styles['scene']}>
        <ol ref={setPanorama} class={[styles['panorama'], scrollStyles['thin']]}>
          <TalentBeginning
            trackName={props.trackName}
            player={props.controls.player}
            onShowCitizenship={props.onShowCitizenship}
          />
          <For each={props.levels} keyed={({ level }) => level}>
            {(level) => (
              <TalentLevelCard
                trackName={props.trackName}
                level={level()}
                controls={props.controls}
                onChoose={({ badgeCode }) => setGoalCode(badgeCode)}
              />
            )}
          </For>
        </ol>
      </div>
      <TalentProgress
        trackName={props.trackName}
        levels={props.levels}
        openIndex={openIndex()}
        controls={props.controls}
        onShowLevel={showLevel}
      />
      <Show when={goal()}>
        {(task) => (
          <TalentGoal
            trackName={props.trackName}
            task={task()}
            controls={props.controls}
            links={props.links}
            onLeave={props.onLeave}
            onClose={() => setGoalCode(undefined)}
          />
        )}
      </Show>
    </>
  );
};
