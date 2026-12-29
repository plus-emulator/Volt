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
  readonly claim: (level: number, track: PassTrack) => void;
  readonly buyGoldPass: () => void;
  readonly buyTier: () => void;
}

interface Purchase {
  readonly price: Price;
  readonly title: string;
  readonly writeText: (price: string) => string;
  readonly question: ServerQuestion<PurchaseResult>;
}

const planGoldPass = (text: PluginApi['text'], { season }: PassNews): Purchase => ({
  price: season.goldPass,
  title: text('gold.title'),
  writeText: (price) => text('gold.confirm', { price }),
  question: askBuyGoldPass({ price: season.goldPass }),
});

const planNextTier = (text: PluginApi['text'], { progress, season }: PassNews): Purchase | undefined => {
  const next = measureProgress(season, progress).next;
  return (
    next && {
      price: season.level,
      title: text('tier.buy', { level: next.level }),
      writeText: (price) => text('tier.confirm', { level: next.level, price }),
      question: askBuyLevel({ level: next.level, price: season.level }),
    }
  );
};

export const createSeasonPass = (hotel: PluginApi, openPanel: () => void): SeasonPass => {
  const { messages, notices, sounds, state, text } = hotel;
  const news = followPassNews(hotel, openPanel);
  const [isBusy, setIsBusy] = createSignal(false);

  const showError = (error: string): Promise<void> =>
    notices.alert({ title: text('title'), text: text(`error.${error}`) });

  const ask = async (question: ServerQuestion<PurchaseResult>): Promise<void> => {
    const creditsBefore = state.credits();
    const answer = await messages.ask(question);
    if (!answer?.ok) await showError(answer?.error ?? 'no_answer');
    else if (state.credits() === creditsBefore) sounds.play('credits');
  };

  const buy = async (plan: typeof planNextTier): Promise<void> => {
    const shown = news();
    const purchase = shown && plan(text, shown);
    if (!purchase) return undefined;
    const { price, question, title, writeText } = purchase;
    if (price.amount === 0) return showError('not_for_sale');
    const describe = await hotel.loadRewardDescriber();
    const { title: writtenPrice } = describe({
      kind: 'currency',
      pointsType: price.currency,
      amount: price.amount,
    });
    if (!(await notices.confirm({ title, text: writeText(writtenPrice), acceptTitle: text('buy') }))) return undefined;
    return news()?.season.id === shown.season.id ? ask(question) : showError('season_over');
  };

  const workAlone = async (work: () => Promise<void>): Promise<void> => {
    if (isBusy()) return;
    setIsBusy(true);
    try {
      await work();
    } finally {
      setIsBusy(false);
    }
  };

  return {
    news,
    isBusy,
    claim: (level, track) => void workAlone(() => ask(askClaim({ level, track }))),
    buyGoldPass: () => void workAlone(() => buy(planGoldPass)),
    buyTier: () => void workAlone(() => buy(planNextTier)),
  };
};
