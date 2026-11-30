import { describe, expect, it } from 'vitest';
import { groupWiredVariableFxStatuses } from './WiredVariableFxOverlay.helpers';

const config = (configId: number, category: number) => ({
    configId,
    userFx: true,
    showMode: 0,
    updateMask: 0,
    showOnMouseHover: false,
    showDurationMs: 3000,
    category,
    styleId: 0,
    colorId: -1,
    widthId: 2,
    rendererId: 0,
    defaultMinValue: 0,
    defaultMaxValue: 100,
    extra: {}
});

const entry = (configId: number, userEntity: boolean, entityId: number, variableId = 'user:20') => {
    const key = `${configId}|${variableId}|${userEntity ? 'u' : 'f'}|${entityId}`;

    return [
        key,
        {
            key,
            status: { configId, variableId, initialize: false, userEntity, entityId, value: 1, overrideMinValue: null, overrideMaxValue: null, extra: {} },
            changedAt: 0,
            previousValue: null
        }
    ] as const;
};

describe('WiredVariableFxOverlay helpers', () => {
    it('piles statuses per avatar or furni, sends boss bars to the top and skips unknown configs', () => {
        const configs = { 7: config(7, 1), 8: config(8, 0), 9: config(9, 4) };
        const statuses = Object.fromEntries([entry(8, true, 100), entry(7, true, 100), entry(7, false, 500), entry(9, true, 100), entry(42, true, 100)]);

        const groups = groupWiredVariableFxStatuses(configs, statuses);

        expect(groups.bosses.map((drawn) => drawn.config.configId)).toEqual([9]);
        expect(groups.entities.map((group) => group.entityKey)).toEqual(['f:500', 'u:100']);
        expect(groups.entities[1].drawn.map((drawn) => drawn.config.configId)).toEqual([7, 8]);
        expect(groups.entities[0].userEntity).toBe(false);
        expect(groups.entities[0].entityId).toBe(500);
    });
});
