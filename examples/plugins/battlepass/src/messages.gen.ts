// Generated from server-part/messages.json by volt-plugin-sdk. Do not edit: build the server part, then this part.
import { defineMessages, request, toClient } from 'volt-plugin-sdk';

export interface BuyGoldPassRequest {
    readonly price: Price;
}

export interface BuyLevelRequest {
    readonly level: number;
    readonly price: Price;
}

export interface ClaimRequest {
    readonly level: number;
    readonly track?: PassTrack;
}

export interface ClaimResult {
    readonly ok: boolean;
    readonly error?: string;
}

export type PassTrack = 'Free' | 'Gold';

export interface Price {
    readonly currency: number;
    readonly amount: number;
}

export interface PurchaseResult {
    readonly ok: boolean;
    readonly error?: string;
}

export interface RewardView {
    readonly kind: string;
    readonly amount: number;
    readonly furniClientId: number;
    readonly wallFurni: boolean;
    readonly badge: string;
}

export interface SeasonMessage {
    readonly id: number;
    readonly name: string;
    readonly startsAt: string;
    readonly endsAt: string;
    readonly tiers: readonly TierView[];
    readonly goldPass: Price;
    readonly level: Price;
}

export interface StateMessage {
    readonly seasonId: number;
    readonly xp: number;
    readonly level: number;
    readonly goldPass: boolean;
    readonly freeClaimed: readonly number[];
    readonly goldClaimed: readonly number[];
}

export interface TierView {
    readonly level: number;
    readonly xpNeeded: number;
    readonly free: readonly RewardView[];
    readonly gold: readonly RewardView[];
}

export const messages = defineMessages({
    season: toClient<SeasonMessage>('battlepass.season'),
    state: toClient<StateMessage>('battlepass.state'),
    buyGoldPass: request<BuyGoldPassRequest, PurchaseResult>('battlepass.buy_gold_pass'),
    buyLevel: request<BuyLevelRequest, PurchaseResult>('battlepass.buy_level'),
    claim: request<ClaimRequest, ClaimResult>('battlepass.claim')
});
