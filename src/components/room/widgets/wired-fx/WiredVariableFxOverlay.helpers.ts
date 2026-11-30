import { IWiredVariableFxConfig } from '@volt/renderer';
import { WIRED_FX_CATEGORY, WIRED_FX_CONFIG_EXTRA } from '../../../../api';
import { IWiredVariableFxStatusEntry } from '../../../../hooks';

export interface IWiredVariableFxDrawn {
    entry: IWiredVariableFxStatusEntry;
    config: IWiredVariableFxConfig;
}

/** Every fx drawn over one avatar or furni, stacked in config order so the pile is stable. */
export interface IWiredVariableFxEntityGroup {
    entityKey: string;
    userEntity: boolean;
    entityId: number;
    drawn: IWiredVariableFxDrawn[];
}

export interface IWiredVariableFxGroups {
    entities: IWiredVariableFxEntityGroup[];
    bosses: IWiredVariableFxDrawn[];
}

/** The "Order in FX stack" the server sent in the config extra; 0 when absent, as the official renderer reads it. */
export const wiredVariableFxStackOrder = (config: IWiredVariableFxConfig): number => {
    const order = parseInt(config.extra?.[WIRED_FX_CONFIG_EXTRA.STACK_ORDER] ?? '', 10);

    return Number.isFinite(order) ? order : 0;
};

/**
 * Pairs each status with its config and sorts them by where they draw: boss bars go to the top
 * of the screen, everything else piles up over its avatar or furni. A status whose config has
 * not arrived yet is skipped rather than drawn wrong.
 */
export const groupWiredVariableFxStatuses = (
    configs: Record<number, IWiredVariableFxConfig>,
    statuses: Record<string, IWiredVariableFxStatusEntry>
): IWiredVariableFxGroups => {
    const entities = new Map<string, IWiredVariableFxEntityGroup>();
    const bosses: IWiredVariableFxDrawn[] = [];

    for (const entry of Object.values(statuses)) {
        const config = configs[entry.status.configId];

        if (!config) continue;

        const drawn: IWiredVariableFxDrawn = { entry, config };

        if (config.category === WIRED_FX_CATEGORY.BOSS_BAR) {
            bosses.push(drawn);
            continue;
        }

        const entityKey = `${entry.status.userEntity ? 'u' : 'f'}:${entry.status.entityId}`;
        let group = entities.get(entityKey);

        if (!group) {
            group = { entityKey, userEntity: entry.status.userEntity, entityId: entry.status.entityId, drawn: [] };
            entities.set(entityKey, group);
        }

        group.drawn.push(drawn);
    }

    // The official stack sorts a higher order first (lower in the pile), then by config; the pile stays stable between flushes.
    const byConfig = (left: IWiredVariableFxDrawn, right: IWiredVariableFxDrawn) =>
        wiredVariableFxStackOrder(right.config) - wiredVariableFxStackOrder(left.config) ||
        left.config.configId - right.config.configId ||
        left.entry.status.variableId.localeCompare(right.entry.status.variableId);

    for (const group of entities.values()) group.drawn.sort(byConfig);

    bosses.sort((left, right) => byConfig(left, right) || left.entry.status.entityId - right.entry.status.entityId);

    return {
        entities: [...entities.values()].sort((left, right) => left.entityKey.localeCompare(right.entityKey)),
        bosses
    };
};
