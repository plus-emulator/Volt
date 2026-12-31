import type { TalentLevel, TalentTrackName } from '@volt/world';
import { createEffect, createMemo, createSignal, Show } from 'solid-js';
import type { LinkControls } from '../link-controls.ts';
import type { ProgressControls } from '../progress-controls.ts';
import { TalentGoal } from './talent-goal.tsx';
import { TalentPanorama } from './talent-panorama.tsx';
import { TalentProgress } from './talent-progress.tsx';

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

export const TalentTrack = (props: TalentTrackProps) => {
  const [panorama, setPanorama] = createSignal<HTMLElement | undefined>(undefined, { ownedWrite: true });
  const [goalCode, setGoalCode] = createSignal<string>();
  const goal = createMemo(() =>
    props.levels.flatMap(({ tasks }) => tasks).find(({ badgeCode }) => badgeCode === goalCode()),
  );
  const openIndex = createMemo(() => findOpenIndex(props.levels));
  const showLevel = (index: number): void => scrollToLevel(panorama(), index);
  createEffect(
    () => [panorama(), props.trackName, openIndex()] as const,
    ([, , index]) => showLevel(index),
  );
  return (
    <>
      <TalentPanorama
        trackName={props.trackName}
        levels={props.levels}
        controls={props.controls}
        onReady={setPanorama}
        onChoose={({ badgeCode }) => setGoalCode(badgeCode)}
        onShowCitizenship={props.onShowCitizenship}
      />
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
