import {
    AddLinkEventTracker,
    BadgePointLimitsEvent,
    GetLocalizationManager,
    ILinkEventTracker,
    RemoveLinkEventTracker,
    RoomEngineObjectEvent,
    RoomEngineObjectPlacedEvent,
    RoomSessionEvent
} from '@volt/renderer';
import { FC, useEffect, useLayoutEffect, useRef } from 'react';
import { isObjectMoverRequested, setObjectMoverRequested } from '../../api';
import { useInventoryTrade, useMessageEvent, useVoltEvent, useWiredTrading } from '../../hooks';
import { useInventoryWindowStore } from '../../state';
import { PLACING_HIDE_CODE } from './views/hideSheetForPlacement';
import { resetStores } from '../../state/resetStores';

const TAB_FURNITURE = 'inventory.furni';
const TAB_BOTS = 'inventory.bots';
const TAB_PETS = 'inventory.furni.tab.pets';
const TAB_BADGES = 'inventory.badges';

const TAB_BY_CODE: Record<string, string> = {
    furni: TAB_FURNITURE,
    furniture: TAB_FURNITURE,
    pets: TAB_PETS,
    badges: TAB_BADGES,
    bots: TAB_BOTS
};

/** Work the inventory does for others: its links, the badge point limits at login, placement and trades. It runs also when a theme replaces the inventory. */
export const InventoryJobs: FC<{}> = () => {
    const isVisible = useInventoryWindowStore((state) => state.isVisible);
    const { isTrading = false } = useInventoryTrade();
    const { isOpen: isWiredTrading = false } = useWiredTrading();
    const reopenAfterPlacementRef = useRef(false);
    const wasTradingRef = useRef(false);

    useVoltEvent<RoomEngineObjectPlacedEvent>(RoomEngineObjectEvent.PLACED, (event) => {
        if (!isObjectMoverRequested()) return;
        setObjectMoverRequested(false);
        if (!event.placedInRoom || reopenAfterPlacementRef.current) useInventoryWindowStore.getState().setVisible(true);
        reopenAfterPlacementRef.current = false;
    });

    useVoltEvent<RoomSessionEvent>([RoomSessionEvent.CREATED, RoomSessionEvent.ENDED], (event) => {
        const store = useInventoryWindowStore.getState();
        switch (event.type) {
            case RoomSessionEvent.CREATED:
                store.setRoomSession(event.session);
                return;
            case RoomSessionEvent.ENDED:
                store.setRoomSession(null);
                store.setVisible(false);
                return;
        }
    });

    useMessageEvent<BadgePointLimitsEvent>(BadgePointLimitsEvent, (event) => {
        const parser = event.getParser();
        for (const data of parser.data) GetLocalizationManager().setBadgePointLimit(data.badgeId, data.limit);
    });

    useEffect(() => {
        const linkTracker: ILinkEventTracker = {
            linkReceived: (url: string) => {
                const parts = url.split('/');
                if (parts.length < 2) return;
                const store = useInventoryWindowStore.getState();

                switch (parts[1]) {
                    case 'show':
                        store.setVisible(true);
                        if (parts[2] && TAB_BY_CODE[parts[2]]) store.setCurrentTab(TAB_BY_CODE[parts[2]]);
                        return;
                    case 'hide':
                        reopenAfterPlacementRef.current = parts[2] === PLACING_HIDE_CODE;
                        store.setVisible(false);
                        return;
                    case 'toggle':
                        store.toggleVisible();
                        if (parts[2] && TAB_BY_CODE[parts[2]]) store.setCurrentTab(TAB_BY_CODE[parts[2]]);
                        return;
                }
            },
            eventUrlPrefix: 'inventory/'
        };

        AddLinkEventTracker(linkTracker);
        return () => RemoveLinkEventTracker(linkTracker);
    }, []);

    // A layout effect, so a window that is open never paints the old tab when a trade starts.
    useLayoutEffect(() => {
        if (wasTradingRef.current === isTrading) return;
        wasTradingRef.current = isTrading;
        if (isTrading) useInventoryWindowStore.getState().setCurrentTab(TAB_FURNITURE);
    }, [isTrading]);

    useEffect(() => {
        if (!isVisible && (isTrading || isWiredTrading)) useInventoryWindowStore.getState().setVisible(true);
    }, [isVisible, isTrading, isWiredTrading]);

    useEffect(() => () => resetStores(useInventoryWindowStore), []);

    return null;
};
