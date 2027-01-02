import { createEffect, createMemo, createSignal, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { LookButton } from '../look-button/look-button.tsx';
import { RewardBadge } from './reward-badge.tsx';
import type { CampaignWidgetProps } from './campaign-widget-props.ts';
import { WidgetWords } from './widget-words.tsx';

interface OnlineGoalProps extends CampaignWidgetProps {
  readonly code: string;
  readonly badgeCode: string;
}

const REFRESH_MILLISECONDS = 5000;
const ONLINE_TEXTS = 'landing.view.concurrentusers';
const REACHED_TEXTS = 'landing.view.community.achieved';

const ClaimButton = (props: { readonly title: string; readonly onClaim: () => void }) => {
  const [isClaiming, setIsClaiming] = createSignal(false);
  const claim = (): void => {
    setIsClaiming(true);
    props.onClaim();
  };
  return (
    <LookButton look="thick" isDisabled={isClaiming()} onPress={claim}>
      {props.title}
    </LookButton>
  );
};

export const OnlineGoal = (props: OnlineGoalProps) => {
  const { campaigns, commands } = props.controls.campaigns;
  const { links } = props.controls;
  const goal = followSource(campaigns, (source) => source.onlineGoal);
  const isRunning = createMemo(() => (goal()?.stage ?? 'running') === 'running');
  const readReached = (part: string, fallback: string): string =>
    props.texts.read(`${REACHED_TEXTS}.${part}.${props.code}`) || props.texts.read(`${ONLINE_TEXTS}.${fallback}`);
  const readRunning = (part: string): string =>
    props.texts.readFor(`${ONLINE_TEXTS}.${part}`, props.code, {
      userCount: goal()?.playersOnline ?? 0,
      userGoal: goal()?.playersNeeded ?? 0,
      domain: 'hotel',
    });
  createEffect(isRunning, (isWaiting) => {
    commands.requestOnlineGoal();
    if (!isWaiting) return undefined;
    const timer = setInterval(commands.requestOnlineGoal, REFRESH_MILLISECONDS);
    return () => clearInterval(timer);
  });
  return (
    <Show when={goal()}>
      {(shown) => (
        <Show
          when={isRunning()}
          fallback={
            <>
              <WidgetWords look="caption" words={readReached('caption', 'caption.success')} links={links} />
              <WidgetWords look="text" words={readReached('bodytext', 'bodytext.success')} links={links} />
              <RewardBadge
                badgeCode={props.badgeCode}
                text={readReached('reward', 'reward')}
                controls={props.controls}
              />
              <Show when={shown().stage === 'claimable'}>
                <ClaimButton title={readReached('getbadge', 'redeem')} onClaim={commands.claimOnlineGoalBadge} />
              </Show>
            </>
          }
        >
          <WidgetWords look="caption" words={readRunning('caption')} links={links} />
          <WidgetWords look="text" words={readRunning('bodytext')} links={links} />
          <WidgetWords look="subcaption" words={readRunning('info')} links={links} />
        </Show>
      )}
    </Show>
  );
};
