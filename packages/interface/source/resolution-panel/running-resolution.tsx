import type { ResolutionProgress } from '@volt/world';
import { createMemo, createSignal, Show } from 'solid-js';
import { ConfirmationCard } from '../confirmation-card/confirmation-card.tsx';
import { CountdownClock } from '../countdown-clock/countdown-clock.tsx';
import type { HotelControls } from '../hotel-controls.ts';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './running-resolution.module.css';

interface RunningResolutionProps {
  readonly running: ResolutionProgress;
  readonly controls: Pick<HotelControls, 'badges' | 'campaigns'>;
}

const PROGRESS_RULES: WindowRules = { size: [419, 'auto'], place: 'center', margins: [34, 8, 12] };

const ResolutionBar = (props: Pick<RunningResolutionProps, 'running'> & { readonly title: string }) => {
  const readText = useWindowTexts();
  return (
    <div class={styles['progress']}>
      <progress
        class={styles['bar']}
        aria-label={props.title}
        value={props.running.progress}
        max={Math.max(1, props.running.goal)}
      />
      <strong>
        {readText('resolution.progress.progress', {
          progress: props.running.progress,
          total: props.running.goal,
        })}
      </strong>
    </div>
  );
};

export const RunningResolution = (props: RunningResolutionProps) => {
  loadPanelArt('resolutions');
  const { badges, campaigns } = props.controls;
  const { resolutionCommands: commands } = campaigns;
  const readText = useWindowTexts();
  const describer = createMemo(() => badges.loadDescriber());
  const description = () => describer()(props.running.badgeCode);
  const [isAsking, setIsAsking] = createSignal(false);
  return (
    <Show
      when={!isAsking()}
      fallback={
        <ConfirmationCard
          question={readText('resolution.reset.confirmation.title')}
          consequence={readText('resolution.reset.confirmation.text')}
          confirmTitle={readText('generic.ok')}
          onConfirm={() => commands.reset(props.running.furnitureId)}
          onClose={() => setIsAsking(false)}
        />
      }
    >
      <Panel title={readText('resolution.progress.title')} rules={PROGRESS_RULES} onClose={commands.close}>
        <div class={styles['page']}>
          <div class={styles['achievement']}>
            <span class={styles['badge']}>
              <img src={badges.locateBadge(props.running.badgeCode)} alt="" decoding="async" />
            </span>
            <div class={styles['words']}>
              <strong>{description().title}</strong>
              <p>{description().text}</p>
              <PushButton onPress={() => setIsAsking(true)}>{readText('resolution.progress.reset')}</PushButton>
            </div>
          </div>
          <ResolutionBar running={props.running} title={description().title} />
          <div class={styles['time']}>
            {readText('resolution.progress.time.left')}
            <CountdownClock endsAt={props.running.endsAt} />
          </div>
        </div>
      </Panel>
    </Show>
  );
};
