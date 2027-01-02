import type { ChatVote } from '@volt/world';
import { For, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { createClock } from '../create-clock.ts';
import { describeMessageAge } from '../describe-message-age.ts';
import { useEtchedField } from '../etched-field/use-etched-field.ts';
import type { GuideControls } from '../guide-controls.ts';
import { Countdown } from '../guide-windows/countdown.tsx';
import type { StageOf } from '../guide-windows/find-stage.ts';
import { LinkButton } from '../link-button/link-button.tsx';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './case-window.module.css';
import { ReviewedLines } from './reviewed-lines.tsx';

interface CaseWindowProps {
  readonly voting: StageOf<'voting'> | undefined;
  readonly commands: GuideControls['reviews'];
}

interface VoteLook {
  readonly vote: ChatVote;
  readonly title: WindowTextKey;
  readonly advice: WindowTextKey;
}

const VOTES: readonly VoteLook[] = [
  {
    vote: 'acceptable',
    title: 'guide.bully.request.guide.vote.ok',
    advice: 'guide.bully.request.guide.vote.ok.tooltip',
  },
  {
    vote: 'bad',
    title: 'guide.bully.request.guide.vote.bad',
    advice: 'guide.bully.request.guide.vote.bad.tooltip',
  },
  {
    vote: 'veryBad',
    title: 'guide.bully.request.guide.vote.very_bad',
    advice: 'guide.bully.request.guide.vote.very_bad.tooltip',
  },
];

const GATHERING_FRAMES = 4;
const FRAME_MILLISECONDS = 500;

const Gathering = () => {
  const readText = useWindowTexts();
  const now = createClock(FRAME_MILLISECONDS);
  const frame = () => (Math.floor(now() / FRAME_MILLISECONDS) % GATHERING_FRAMES) + 1;
  return (
    <output class={styles['gathering']}>
      <b>{readText('guide.bully.request.guide.vote.waiting')}</b>
      <ArtIcon name={`guardian-gathering-${frame()}`} title="" />
    </output>
  );
};

export const CaseWindow = (props: CaseWindowProps) => {
  const readText = useWindowTexts();
  const fieldLook = useEtchedField();
  return (
    <div class={[styles['case'], fieldLook]}>
      <Show when={props.voting}>
        {(voting) => (
          <div class={styles['countdown']}>
            <Countdown endsAt={voting().voteBy} />
          </div>
        )}
      </Show>
      <p class={styles['incident']}>
        <b>{readText('guide.bully.request.guide.vote.subtitle')}</b>
        <Show when={props.voting}>
          {(voting) => <small>({describeMessageAge(readText, voting().chat.happenedAt)})</small>}
        </Show>
      </p>
      <div class={styles['record']}>
        <Show when={props.voting} fallback={<Gathering />}>
          {(voting) => <ReviewedLines speeches={voting().chat.speeches} />}
        </Show>
      </div>
      <div class={styles['judging']}>
        <b class={styles['question']}>{readText('guide.bully.request.guide.vote.question')}</b>
        <div class={styles['votes']}>
          <For each={VOTES}>
            {({ advice, title, vote }) => (
              <button
                type="button"
                class={styles['vote']}
                data-vote={vote}
                data-label={readText(advice)}
                disabled={!props.voting}
                onClick={() => props.commands.vote(vote)}
              >
                <span class={styles['face']} />
                {readText(title)}
              </button>
            )}
          </For>
        </div>
        <div class={styles['leaving']}>
          <LinkButton onPress={props.commands.leave}>{readText('guide.bully.request.guide.vote.close')}</LinkButton>
        </div>
      </div>
    </div>
  );
};
