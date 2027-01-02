import type { CommunityGoal } from '@volt/world';
import { For, onSettled, Show } from 'solid-js';
import type { CampaignTexts } from '../campaign-texts.ts';
import { followSource } from '../follow-source.ts';
import { HotelPicture } from '../hotel-picture/hotel-picture.tsx';
import { OwnFigure } from '../own-figure/own-figure.tsx';
import type { CampaignWidgetProps } from './campaign-widget-props.ts';
import styles from './goal-prizes.module.css';
import { WidgetWords } from './widget-words.tsx';

const PRIZE_TEXTS = 'landing.view.competition.prizes';
const TIERS = [1, 2, 3] as const;
const FACING_LEFT = 2;

const findRanks = (winnerCounts: readonly number[], tier: number): { readonly start: number; readonly end: number } => {
  const sum = (tiers: number): number => winnerCounts.slice(0, tiers).reduce((total, count) => total + count, 0);
  return { start: sum(tier - 1) + 1, end: sum(tier) };
};

const findOwnRankText = ({ isExpired, ownRank }: CommunityGoal): string => {
  if (isExpired) return 'yourfinalrank';
  return ownRank > 0 ? 'yourrank' : 'youarenotranked';
};

const readPrizeText = (texts: CampaignTexts, key: string, values = {}): string =>
  texts.read(`${PRIZE_TEXTS}.${key}`, values);

const OwnRank = (props: CampaignWidgetProps & { readonly goal: CommunityGoal }) => (
  <div class={styles['own']}>
    <span class={styles['face']}>
      <OwnFigure player={props.controls.player} direction={FACING_LEFT} />
    </span>
    <strong>{readPrizeText(props.texts, findOwnRankText(props.goal), { rank: props.goal.ownRank })}</strong>
    <Show when={!props.goal.isExpired}>
      <p class={styles['info']}>
        {readPrizeText(
          props.texts,
          `${props.goal.code}.${props.goal.ownRank > 0 ? 'yourrankinfo' : 'youarenotrankedinfo'}`,
          {
            points: props.goal.ownScore,
          },
        )}
      </p>
    </Show>
  </div>
);

export const GoalPrizes = (props: CampaignWidgetProps) => {
  const { campaigns, commands } = props.controls.campaigns;
  const { links, locateImage } = props.controls;
  const goal = followSource(campaigns, (source) => source.communityGoal);
  const read = (key: string, values = {}): string => readPrizeText(props.texts, key, values);
  const describeRanks = ({ winnerCounts }: CommunityGoal, tier: number): string => {
    const ranks = findRanks(winnerCounts, tier);
    return read(ranks.start === ranks.end ? 'rank' : 'ranks', ranks);
  };
  onSettled(commands.requestCommunityGoal);
  const prizeGoal = (): CommunityGoal | undefined => (goal()?.winnerCounts.length ? goal() : undefined);
  return (
    <Show when={prizeGoal()}>
      {(shown) => (
        <section class={styles['prizes']}>
          <WidgetWords look="caption" words={read(`${shown().code}.caption`)} links={links} />
          <WidgetWords look="text" words={read(`${shown().code}.info`)} links={links} />
          <div class={styles['box']}>
            <HotelPicture class={styles['picture']} url={locateImage(`reception/${shown().code}Reward.png`)} />
            <div class={styles['reward']}>
              <strong class={styles['name']}>{read(`${shown().code}.rewardname`)}</strong>
              <p class={styles['info']}>{read(`${shown().code}.rewardinfo`)}</p>
              <dl class={styles['ranks']}>
                <For each={TIERS.slice(0, shown().winnerCounts.length)}>
                  {(tier) => (
                    <>
                      <dt>{read(`${shown().code}.rank${tier}`)}</dt>
                      <dd>{describeRanks(shown(), tier)}</dd>
                    </>
                  )}
                </For>
              </dl>
            </div>
            <Show when={!shown().isExpired || shown().ownRank > 0}>
              <OwnRank goal={shown()} {...props} />
            </Show>
          </div>
        </section>
      )}
    </Show>
  );
};
