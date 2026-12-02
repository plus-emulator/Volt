/** The messages of the server part. The fields are the properties of its C# records in camel case. */
export type RewardKind = 'Credits' | 'Duckets' | 'Diamonds' | 'Furni' | 'Badge';

export type Track = 'Free' | 'Gold';

export interface Reward {
    kind: RewardKind;
    amount: number;
    /** The furni type that the client uses, for a reward of the kind `Furni`. */
    furniClientId: number;
    wallFurni: boolean;
    badge: string;
}

export interface Tier {
    level: number;
    xpNeeded: number;
    free: Reward[];
    gold: Reward[];
}

/** A price of the server part. `currency` is a currency type such as -1 for credits. An amount of 0 means it is not sold. */
export interface Price {
    currency: number;
    amount: number;
}

/** `battlepass.season`. The id is 0 while no season runs. */
export interface Season {
    id: number;
    name: string;
    startsAt: string;
    endsAt: string;
    tiers: Tier[];
    goldPass: Price;
    level: Price;
}

// #region state-type
/** `battlepass.state`: the progress of the player in the season `seasonId`, and the tiers claimed on each track. */
export interface PassState {
    seasonId: number;
    xp: number;
    level: number;
    goldPass: boolean;
    freeClaimed: number[];
    goldClaimed: number[];
}
// #endregion state-type

/** The answer to `battlepass.claim`, `battlepass.buy_gold_pass` and `battlepass.buy_level`. `error` is a code such as `not_enough`. */
export interface Answer {
    ok: boolean;
    error: string;
}

/** The currency type of each currency reward, as the game data names it. */
export const CURRENCY_TYPES: Partial<Record<RewardKind, number>> = { Credits: -1, Duckets: 0, Diamonds: 5 };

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

/** The tier that the player can buy. The server part sells only the tier number right after the current one. */
export const tierForSale = (season: Season, state: PassState) => season.tiers.find((tier) => tier.level === state.level + 1) ?? null;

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
