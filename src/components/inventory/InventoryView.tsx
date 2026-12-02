import { FC, useCallback } from 'react';
import { lazyWindow } from '../../common/lazyWindow';
import { useInventoryTrade } from '../../hooks';
import { useInventoryWindowStore } from '../../state';

const LazyInventoryWindow = lazyWindow(
    () => import('./InventoryWindow').then((module) => ({ default: module.InventoryWindow })),
    'Inventory'
);

/** The inventory window. Its links, packets and trade handling run in `InventoryJobs`. */
export const InventoryView: FC<{}> = () => {
    const isVisible = useInventoryWindowStore((state) => state.isVisible);
    const currentTab = useInventoryWindowStore((state) => state.currentTab);
    const roomSession = useInventoryWindowStore((state) => state.roomSession);
    const setCurrentTab = useInventoryWindowStore((state) => state.setCurrentTab);
    const { isTrading = false, stopTrading = null } = useInventoryTrade();

    const onClose = useCallback(() => {
        if (isTrading) stopTrading();
        useInventoryWindowStore.getState().setVisible(false);
    }, [isTrading, stopTrading]);

    if (!isVisible) return null;

    return <LazyInventoryWindow currentTab={currentTab} onChunkError={onClose} onClose={onClose} roomSession={roomSession} setCurrentTab={setCurrentTab} />;
};
