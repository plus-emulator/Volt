import { useEffect } from 'react';

const shownGroups = new Map<object, number>();

/** Marks a group as shown while the caller shows it: its details are asked for again when the server says they changed. */
export const useShownGroup = (groupId: number) =>
{
    useEffect(() =>
    {
        if (!groupId) return;

        const owner = {};

        shownGroups.set(owner, groupId);

        return () =>
        {
            shownGroups.delete(owner);
        };
    }, [groupId]);
};

export const isGroupShown = (groupId: number) => [...shownGroups.values()].includes(groupId);
