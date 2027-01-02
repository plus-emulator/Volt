import type { CommunityGoal } from '@volt/world';
import { onSettled, Show, untrack } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { LookButton } from '../look-button/look-button.tsx';
import { WidgetHeading } from '../widget-heading/widget-heading.tsx';
import type { CampaignWidgetProps } from './campaign-widget-props.ts';
import styles from './community-goal.module.css';
import { GoalMeter } from './goal-meter.tsx';
import { WidgetWords } from './widget-words.tsx';

interface CommunityGoalProps extends CampaignWidgetProps {
  readonly kind: 'communityGoal' | 'teamGoal' | 'goalVote';
  readonly shopPage?: string | undefined;
}

const SIDES = [
  { side: 1, textKey: 'landing.view.vote_one_button.text' },
  { side: 2, textKey: 'landing.view.vote_two_button.text' },
] as const;

const GoalVote = (props: CampaignWidgetProps & { readonly goal: CommunityGoal }) => {
  const { campaigns, commands } = props.controls.campaigns;
  const hasVoted = followSource(campaigns, (source) => source.hasVoted);
  return (
    <Show when={!hasVoted() && props.goal.ownScore === 0 && !props.goal.isExpired}>
      {SIDES.map(({ side, textKey }) => (
        <span class={styles['vote']}>
          <LookButton look="thick" onPress={() => commands.voteForSide(side)}>
            {props.texts.readFor(textKey, props.goal.code)}
          </LookButton>
        </span>
      ))}
    </Show>
  );
};

export const CommunityGoalWidget = (props: CommunityGoalProps) => {
  const { campaigns, commands } = props.controls.campaigns;
  const { links, locateImage } = props.controls;
  const goal = followSource(campaigns, (source) => source.communityGoal);
  const hasSides = untrack(() => props.kind !== 'communityGoal');
  const read = ({ code, ownRank, ownScore, total }: CommunityGoal, part: string): string =>
    props.texts.readFor(`landing.view.community.${part}`, code, {
      totalAmount: total,
      userRank: ownRank,
      userAmount: ownScore,
    });
  onSettled(commands.requestCommunityGoal);
  return (
    <Show when={goal()}>
      {(shown) => (
        <section class={styles['goal']}>
          <WidgetHeading title={read(shown(), 'headline')} />
          <div class={styles['story']}>
            <WidgetWords look="caption" words={read(shown(), 'caption')} links={links} />
            <WidgetWords look="text" words={read(shown(), 'info')} links={links} />
            <Show when={props.shopPage}>
              {(page) => (
                <span class={styles['shop']}>
                  <LookButton look="thick" onPress={() => links.follow(`catalog/open/${page()}`)}>
                    {props.texts.readFor('landing.view.community_catalog_button.text', shown().code)}
                  </LookButton>
                </span>
              )}
            </Show>
            <Show when={props.kind === 'goalVote'}>
              <GoalVote {...props} goal={shown()} />
            </Show>
          </div>
          <div class={styles['status']}>
            <GoalMeter goal={shown()} hasSides={hasSides} locateImage={locateImage} />
            <Show when={!hasSides}>
              <p class={styles['total']}>{read(shown(), 'meter')}</p>
            </Show>
          </div>
        </section>
      )}
    </Show>
  );
};
