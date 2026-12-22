import { GroupBadgePartsComposer, GroupBadgePartsEvent } from '@volt/renderer';
import { useEffect, useState } from 'react';
import { registerSharedHook, useSharedHook } from '@/state/useSharedHook';
import { IGroupCustomize, SendMessageComposer } from '../../api';
import { useMessageEvent } from '../events';

const useGroupState = () => {
    const [groupCustomize, setGroupCustomize] = useState<IGroupCustomize>(null);

    useMessageEvent<GroupBadgePartsEvent>(GroupBadgePartsEvent, (event) => {
        const parser = event.getParser();

        const customize: IGroupCustomize = {
            badgeBases: [],
            badgeSymbols: [],
            badgePartColors: [],
            groupColorsA: [],
            groupColorsB: []
        };

        parser.bases.forEach((images, id) => customize.badgeBases.push({ id, code: parser.baseCodeIds.get(id) ?? id, images }));
        parser.symbols.forEach((images, id) => customize.badgeSymbols.push({ id, code: parser.symbolCodeIds.get(id) ?? id, images }));
        parser.partColors.forEach((color, id) => customize.badgePartColors.push({ id, color }));
        parser.colorsA.forEach((color, id) => customize.groupColorsA.push({ id, color }));
        parser.colorsB.forEach((color, id) => customize.groupColorsB.push({ id, color }));

        setGroupCustomize(customize);
    });

    // Once at the start: the renderer draws every group badge from these parts.
    useEffect(() => {
        SendMessageComposer(new GroupBadgePartsComposer());
    }, []);

    return { groupCustomize };
};

export const useGroup = () => useSharedHook(useGroupState);

registerSharedHook(useGroupState);
