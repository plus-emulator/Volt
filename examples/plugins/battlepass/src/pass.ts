import type { PassTrack, Price, RewardView, SeasonMessage, StateMessage, TierView } from './messages.gen';

/** The messages of the server part. Their types are generated in `messages.gen.ts` from the `messages.json` of the server part. */
export type { Price };

export type Track = PassTrack;

/** `kind` is `Credits`, `Duckets`, `Diamonds`, `Furni` or `Badge`. `furniClientId` is the furni type that the client uses. */
export type Reward = RewardView;

export type Tier = TierView;

/** `battlepass.season`. The id is 0 while no season runs. A price with the amount 0 is not sold. */
export type Season = SeasonMessage;

/** `battlepass.state`: the progress of the player in the season `seasonId`, and the tiers claimed on each track. */
export type PassState = StateMessage;

/** The currency type of each currency reward, as the game data names it. */
export const CURRENCY_TYPES: Partial<Record<string, number>> = { Credits: -1, Duckets: 0, Diamonds: 5 };

export const isCurrentSeason = (season: Season | null, state: PassState | null): state is PassState =>
    !!season && season.id > 0 && state?.seasonId === season.id;

export const rewardsOf = (tier: Tier, track: Track) => (track === 'Gold' ? tier.gold : tier.free);

/** The states of a card: not reached yet, ready to claim, claimed, or gold without the gold pass. An empty card has no reward. */
export type CardState = 'empty' | 'later' | 'ready' | 'claimed' | 'locked';

export const cardState = (tier: Tier, track: Track, state: PassState): CardState => {
    if (!rewardsOf(tier, track).length) return 'empty';
    if ((track === 'Gold' ? state.goldClaimed : state.freeClaimed).includes(tier.level)) return 'claimed';
    if (track === 'Gold' && !state.goldPass) return 'locked';

    return tier.xpNeeded <= state.xp ? 'ready' : 'later';
};

/** The rewards that the player can claim now, on both tracks. */
export const readyCount = (season: Season, state: PassState) =>
    season.tiers.reduce((count, tier) => count + (cardState(tier, 'Free', state) === 'ready' ? 1 : 0) + (cardState(tier, 'Gold', state) === 'ready' ? 1 : 0), 0);

/** The points inside the current tier, for the progress bar. `next` is null after the last tier. */
export const tierProgress = (season: Season, xp: number) => {
    const reached = season.tiers.filter((tier) => tier.xpNeeded <= xp).at(-1);
    const next = season.tiers.find((tier) => tier.xpNeeded > xp) ?? null;
    const from = reached?.xpNeeded ?? 0;

    return next ? { value: xp - from, max: next.xpNeeded - from, next } : { value: 1, max: 1, next };
};

/** The tier that the player can buy. The server part sells only the first tier of the list above the current one. */
export const tierForSale = (season: Season, state: PassState) => season.tiers.find((tier) => tier.level > state.level) ?? null;

/**
 * How far the tier line is filled, in pixels from its start. The point of a tier sits in the middle of its column, and a player
 * between two tiers fills the line part of the way between their two points.
 */
export const lineFill = (season: Season, xp: number, column: number, gap: number) => {
    const tiers = season.tiers;
    const centre = (index: number) => index * (column + gap) + column / 2;
    const next = tiers.findIndex((tier) => tier.xpNeeded > xp);

    if (next === -1) return tiers.length ? centre(tiers.length - 1) : 0;

    const from = next === 0 ? 0 : tiers[next - 1].xpNeeded;
    const part = Math.min(1, Math.max(0, (xp - from) / Math.max(1, tiers[next].xpNeeded - from)));

    return next === 0 ? part * centre(0) : centre(next - 1) + part * (column + gap);
};

/** The days and hours until a date, never below zero, and the minutes for the last hour. Null when the date cannot be read. */
export const timeLeft = (endsAt: string, now: number) => {
    const left = Date.parse(endsAt) - now;

    if (Number.isNaN(left)) return null;

    const hours = Math.floor(Math.max(0, left) / 3_600_000);

    return { days: Math.floor(hours / 24), hours: hours % 24, minutes: Math.ceil(Math.max(0, left) / 60_000), isOver: left <= 0 };
};
