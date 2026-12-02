/** The messages of the server part. The fields are the properties of its C# records in camel case. */
export type RewardKind = 'Credits' | 'Duckets' | 'Diamonds' | 'Furni' | 'Badge';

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
    rewards: Reward[];
}

/** `battlepass.season`. The id is 0 while no season runs. */
export interface Season {
    id: number;
    name: string;
    endsAt: string;
    tiers: Tier[];
}

// #region state-type
/** `battlepass.state`: the progress of the player in the season `seasonId`. */
export interface PassState {
    seasonId: number;
    xp: number;
    level: number;
    claimed: number[];
}
// #endregion state-type

/** The answer to `battlepass.claim`. `error` is a code such as `already_claimed`. */
export interface ClaimResult {
    ok: boolean;
    error: string;
}

/** The currency type of each currency reward, as the game data names it. */
export const CURRENCY_TYPES: Partial<Record<RewardKind, number>> = { Credits: -1, Duckets: 0, Diamonds: 5 };

export const isCurrentSeason = (season: Season | null, state: PassState | null): state is PassState =>
    !!season && season.id > 0 && state?.seasonId === season.id;

/** The tiers the player reached and did not claim yet. */
export const claimableTiers = (season: Season, state: PassState) =>
    season.tiers.filter((tier) => tier.xpNeeded <= state.xp && !state.claimed.includes(tier.level));

/** The points inside the current tier, for the progress bar. `max` is 0 after the last tier. */
export const tierProgress = (season: Season, xp: number) => {
    const reached = season.tiers.filter((tier) => tier.xpNeeded <= xp).at(-1);
    const next = season.tiers.find((tier) => tier.xpNeeded > xp);
    const from = reached?.xpNeeded ?? 0;

    return next ? { value: xp - from, max: next.xpNeeded - from, next } : { value: 1, max: 1, next: null };
};
