import { IWiredVariableFxConfig } from '@volt/renderer';
import { WIRED_FX_CONFIG_EXTRA } from '../../../../api';
import { IWiredVariableFxStatusEntry } from '../../../../hooks';
import { WIRED_FX_FADE_OUT_MS } from './WiredFxStackMotion';

export interface IWiredVariableFxDrawn {
    entry: IWiredVariableFxStatusEntry;
    config: IWiredVariableFxConfig;
}

/** Every fx drawn over one avatar or furni, bottom of the pile first. */
export interface IWiredVariableFxEntityGroup<T extends IWiredVariableFxDrawn = IWiredVariableFxDrawn> {
    entityKey: string;
    userEntity: boolean;
    entityId: number;
    drawn: T[];
}

/** A fx and whether it should show: `since` is when `shown` last changed (performance clock), `drawn` stays true through the fade out. */
export interface IWiredVariableFxPresence extends IWiredVariableFxDrawn {
    shown: boolean;
    since: number;
    drawn: boolean;
}

export const wiredVariableFxEntityKey = (userEntity: boolean, entityId: number): string => `${userEntity ? 'u' : 'f'}:${entityId}`;

/** The "Order in FX stack" the server sent in the config extra; 0 when absent, as the official renderer reads it. */
export const wiredVariableFxStackOrder = (config: IWiredVariableFxConfig): number => {
    const order = parseInt(config.extra?.[WIRED_FX_CONFIG_EXTRA.STACK_ORDER] ?? '', 10);

    return Number.isFinite(order) ? order : 0;
};

/** Bottom of the pile first: a higher stack order, then the value that arrived first, then the lower fx box id. */
export const compareWiredVariableFxDrawn = (left: IWiredVariableFxDrawn, right: IWiredVariableFxDrawn): number =>
    wiredVariableFxStackOrder(right.config) - wiredVariableFxStackOrder(left.config) ||
    (left.entry.createdAt ?? 0) - (right.entry.createdAt ?? 0) ||
    left.config.configId - right.config.configId ||
    left.entry.status.variableId.localeCompare(right.entry.status.variableId) ||
    left.entry.key.localeCompare(right.entry.key);

/** Pairs each status with its config. A status whose config has not arrived yet is skipped rather than drawn wrong. */
export const pairWiredVariableFxStatuses = (
    configs: Record<number, IWiredVariableFxConfig>,
    statuses: Record<string, IWiredVariableFxStatusEntry>
): IWiredVariableFxDrawn[] => {
    const drawn: IWiredVariableFxDrawn[] = [];

    for (const entry of Object.values(statuses)) {
        const config = configs[entry.status.configId];

        if (config) drawn.push({ entry, config });
    }

    return drawn;
};

/** Piles the fx per avatar or furni, each pile sorted bottom first. Every category, boss bars included, piles over its holder. */
export const groupWiredVariableFxStatuses = <T extends IWiredVariableFxDrawn>(drawn: T[]): IWiredVariableFxEntityGroup<T>[] => {
    const entities = new Map<string, IWiredVariableFxEntityGroup<T>>();

    for (const item of drawn) {
        const { userEntity, entityId } = item.entry.status;
        const entityKey = wiredVariableFxEntityKey(userEntity, entityId);
        let group = entities.get(entityKey);

        if (!group) {
            group = { entityKey, userEntity, entityId, drawn: [] };
            entities.set(entityKey, group);
        }

        group.drawn.push(item);
    }

    for (const group of entities.values()) group.drawn.sort(compareWiredVariableFxDrawn);

    return [...entities.values()].sort((left, right) => left.entityKey.localeCompare(right.entityKey));
};

/**
 * Tracks which fx are on screen. A fx that hides or whose status is removed stays drawn for the
 * fade out; a fx that was never shown is not drawn at all.
 */
export const reconcileWiredVariableFxPresence = (
    previous: ReadonlyMap<string, IWiredVariableFxPresence>,
    drawn: IWiredVariableFxDrawn[],
    isShown: (drawn: IWiredVariableFxDrawn) => boolean,
    now: number
): Map<string, IWiredVariableFxPresence> => {
    const next = new Map<string, IWiredVariableFxPresence>();
    const fading = (since: number) => now - since < WIRED_FX_FADE_OUT_MS;

    for (const item of drawn) {
        const old = previous.get(item.entry.key);
        const shown = isShown(item);
        const since = old ? (old.shown === shown ? old.since : now) : shown ? now : -Infinity;

        next.set(item.entry.key, { ...item, shown, since, drawn: shown || fading(since) });
    }

    for (const [key, old] of previous) {
        if (next.has(key)) continue;

        const since = old.shown ? now : old.since;

        if (fading(since)) next.set(key, { ...old, shown: false, since, drawn: true });
    }

    return next;
};
