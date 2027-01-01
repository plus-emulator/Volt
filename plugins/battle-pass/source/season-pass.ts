import type { PluginApi, ServerQuestion } from '@volt/plugin-api';
import { type Accessor, createSignal } from 'solid-js';
import {
  askBuyGoldPass,
  askBuyLevel,
  askClaim,
  type PassTrack,
  type Price,
  type PurchaseResult,
} from './generated/messages.ts';
import { followPassNews, type PassNews } from './pass-news.ts';
import { measureProgress } from './tier-rules.ts';

export interface SeasonPass {
  readonly news: Accessor<PassNews | undefined>;
  readonly isBusy: Accessor<boolean>;
  readonly isClaiming: (level: number, track: PassTrack) => boolean;
  readonly claim: (level: number, track: PassTrack) => void;
  readonly buyGoldPass: () => void;
  readonly unlockGoldReward: () => void;
  readonly buyTier: () => void;
}

interface Purchase {
  readonly price: Price;
  readonly title: string;
  readonly writeText: (price: string) => string;
  readonly question: ServerQuestion<PurchaseResult>;
  readonly refusal: 'not_for_sale' | 'no_gold_pass';
}

const planGoldPass = (text: PluginApi['text'], { season }: PassNews): Purchase => ({
  price: season.goldPass,
  title: text('gold.title'),
  writeText: (price) => text('gold.confirm', { price }),
  question: askBuyGoldPass({ price: season.goldPass }),
  refusal: 'not_for_sale',
});

const planGoldReward = (text: PluginApi['text'], news: PassNews): Purchase => ({
  ...planGoldPass(text, news),
  writeText: (price) => text('gold.offer', { price }),
  refusal: 'no_gold_pass',
});

const planNextTier = (text: PluginApi['text'], { progress, season }: PassNews): Purchase | undefined => {
  const next = measureProgress(season, progress).next;
  return (
    next && {
      price: season.level,
      title: text('tier.buy'),
      writeText: (price) => text('tier.confirm', { level: next.level, price }),
      question: askBuyLevel({ level: next.level, price: season.level }),
      refusal: 'not_for_sale',
    }
  );
};

const nameClaim = (level: number, track: PassTrack): string => `claim ${track} ${level}`;

export const createSeasonPass = (hotel: PluginApi, openPanel: () => void): SeasonPass => {
  const { messages, notices, sounds, text } = hotel;
  const news = followPassNews(hotel, openPanel);
  const [purpose, setPurpose] = createSignal<string>();

  const showError = (error: string): Promise<void> =>
    notices.alert({ title: text('title'), text: text(`error.${error}`) });

  const ask = async (question: ServerQuestion<PurchaseResult>): Promise<void> => {
    const answer = await messages.ask(question);
    if (!answer?.ok) await showError(answer?.error ?? 'no_answer');
    else sounds.play('credits');
  };

  const buy = async (plan: typeof planNextTier): Promise<void> => {
    const shown = news();
    const purchase = shown && plan(text, shown);
    if (!purchase) return undefined;
    const { price, question, refusal, title, writeText } = purchase;
    if (price.amount === 0) return showError(refusal);
    const describe = await hotel.loadRewardDescriber();
    const { title: writtenPrice } = describe({
      kind: 'currency',
      pointsType: price.currency,
      amount: price.amount,
    });
    if (!(await notices.confirm({ title, text: writeText(writtenPrice), acceptTitle: text('buy') }))) return undefined;
    return news()?.season.id === shown.season.id ? ask(question) : showError('season_over');
  };

  const workAlone = async (wanted: string, work: () => Promise<void>): Promise<void> => {
    if (purpose() !== undefined) return;
    setPurpose(wanted);
    try {
      await work();
    } finally {
      setPurpose(undefined);
    }
  };

  return {
    news,
    isBusy: () => purpose() !== undefined,
    isClaiming: (level, track) => purpose() === nameClaim(level, track),
    claim: (level, track) => void workAlone(nameClaim(level, track), () => ask(askClaim({ level, track }))),
    buyGoldPass: () => void workAlone('buy', () => buy(planGoldPass)),
    unlockGoldReward: () => void workAlone('buy', () => buy(planGoldReward)),
    buyTier: () => void workAlone('buy', () => buy(planNextTier)),
  };
};
