import type { ChatVote, GuardianVote } from '@volt/world';
import { For, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { createClock } from '../create-clock.ts';
import type { StageOf } from '../guide-windows/find-stage.ts';
import { LargeChoice } from '../guide-windows/large-choice.tsx';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './votes-window.module.css';

interface VotesWindowProps {
  readonly stage: StageOf<'counting' | 'decided'>;
  readonly onClose: () => void;
}

interface Outcome {
  readonly text: WindowTextKey;
  readonly icon: string;
  readonly isMoving?: boolean;
}

const OUTCOMES: Readonly<Record<GuardianVote, Outcome>> = {
  acceptable: { text: 'guide.bully.request.guide.results.outcome.ok', icon: 'guardian-vote-acceptable' },
  bad: { text: 'guide.bully.request.guide.results.outcome.bad', icon: 'guardian-vote-bad' },
  veryBad: { text: 'guide.bully.request.guide.results.outcome.very_bad', icon: 'guardian-vote-very-bad' },
  refused: { text: 'guide.bully.request.guide.results.outcome.refused', icon: 'guardian-vote-refused' },
  waiting: {
    text: 'guide.bully.request.guide.results.outcome.waiting',
    icon: 'guardian-vote-waiting',
    isMoving: true,
  },
  searching: {
    text: 'guide.bully.request.guide.results.outcome.searching',
    icon: 'guardian-vote-searching',
    isMoving: true,
  },
};

const UNDECIDED: Outcome = {
  text: 'guide.bully.request.guide.results.outcome.inconclusive',
  icon: 'guardian-vote-undecided',
};

const FRAME_MILLISECONDS = 500;

const OutcomePicture = (props: { readonly outcome: Outcome }) => {
  const now = createClock(FRAME_MILLISECONDS);
  const icon = () => {
    const { icon: name, isMoving } = props.outcome;
    return isMoving ? `${name}-${(Math.floor(now() / FRAME_MILLISECONDS) % 2) + 1}` : name;
  };
  return (
    <span class={styles['picture']}>
      <ArtIcon name={icon()} title="" />
    </span>
  );
};

const VoteRow = (props: { readonly vote: GuardianVote; readonly isOwn?: boolean }) => {
  const readText = useWindowTexts();
  return (
    <li class={styles['vote']}>
      <b>{readText(OUTCOMES[props.vote].text)}</b>
      <Show when={props.isOwn}>
        <span class={styles['balloon']}>{readText('guide.bully.request.guide.results.your_vote')}</span>
      </Show>
      <OutcomePicture outcome={OUTCOMES[props.vote]} />
    </li>
  );
};

const describeVerdict = (verdict: ChatVote | undefined): Outcome => (verdict ? OUTCOMES[verdict] : UNDECIDED);

export const VotesWindow = (props: VotesWindowProps) => {
  const readText = useWindowTexts();
  const decided = () => (props.stage.kind === 'decided' ? props.stage : undefined);
  return (
    <div class={styles['results']}>
      <Show
        when={decided()}
        fallback={
          <output class={styles['progress']}>
            <b>{readText('guide.bully.request.guide.results.waiting.title')}</b>
            <span>{readText('guide.bully.request.guide.results.waiting.description')}</span>
          </output>
        }
      >
        {(shown) => (
          <output class={styles['verdict']}>
            <OutcomePicture outcome={describeVerdict(shown().verdict)} />
            <b>{readText(describeVerdict(shown().verdict).text)}</b>
          </output>
        )}
      </Show>
      <b class={styles['label']}>
        {readText(
          decided() ? 'guide.bully.request.guide.results.final.votes' : 'guide.bully.request.guide.results.votes',
        )}
      </b>
      <ul class={styles['votes']}>
        <Show when={props.stage.ownVote}>{(vote) => <VoteRow vote={vote()} isOwn />}</Show>
        <For each={props.stage.votes} keyed={false}>
          {(vote) => <VoteRow vote={vote()} />}
        </For>
      </ul>
      <div class={styles['end']}>
        <p class={[decided() && styles['thanks']]}>
          {readText(decided() ? 'guide.bully.request.guide.results.thanks' : 'guide.bully.request.guide.results.wait')}
        </p>
        <LargeChoice onPress={props.onClose}>{readText('alert.close.button')}</LargeChoice>
      </div>
    </div>
  );
};
