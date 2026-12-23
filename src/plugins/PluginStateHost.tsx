import { FC, useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useStore } from 'zustand';
import type { CurrenciesState, InventoryState, PlayerState, RoomState } from '../../packages/plugin-sdk';
import {
    useInventoryBadges,
    useInventoryFurni,
    useNavigatorData,
    useNotificationActions,
    usePurse,
    useRoom,
    useSessionInfo,
    useUserDataSnapshot,
    useUserPermissions
} from '../hooks';
import { pluginState, setNotificationActions } from './pluginState';

/** Plugins share these values, so no plugin may change what another one reads. */
const frozen = <T,>(value: T): T => {
    if (value && typeof value === 'object' && !Object.isFrozen(value)) {
        Object.values(value).forEach(frozen);
        Object.freeze(value);
    }

    return value;
};

const usePlayer = (): PlayerState | null => {
    const user = useUserDataSnapshot();
    const { userInfo } = useSessionInfo();

    return useMemo(
        () =>
            user?.userId > 0
                ? frozen({ userId: user.userId, name: user.userName, figure: user.figure, gender: user.gender, motto: userInfo?.motto ?? '', clubLevel: user.clubLevel })
                : null,
        [user, userInfo]
    );
};

const usePermissionKeys = () => {
    const permissions = useUserPermissions();

    return useMemo(() => frozen([...(permissions?.entries() ?? [])].filter(([, value]) => value === 1).map(([key]) => key).sort()), [permissions]);
};

const useRoomState = (): RoomState | null => {
    const { roomSession } = useRoom();
    const { navigatorData } = useNavigatorData();
    const data = navigatorData?.enteredGuestRoom;
    const controllerLevel = roomSession?.controllerLevel ?? 0;
    const isOwner = roomSession?.isRoomOwner ?? false;
    const roomId = roomSession?.roomId ?? -1;

    return useMemo(() => {
        if (roomId < 0) return null;

        const known = data?.roomId === roomId;

        return frozen({ roomId, name: known ? data.roomName : '', ownerId: known ? data.ownerId : 0, ownerName: known ? data.ownerName : '', isOwner, controllerLevel });
    }, [roomId, data, isOwner, controllerLevel]);
};

const useCurrencies = (): CurrenciesState => {
    const { purse } = usePurse();

    return useMemo(() => frozen({ credits: purse?.credits ?? 0, points: Object.fromEntries(purse?.activityPoints?.entries() ?? []) }), [purse]);
};

const useInventory = (): InventoryState => {
    const { isInitialized, groupItems, requestInitialization } = useInventoryFurni();
    const { badgeCodes, requestBadges } = useInventoryBadges();
    const isWanted = useStore(pluginState, (state) => state.isInventoryWanted);
    const isRequested = useRef(false);

    useEffect(() => {
        if (!isWanted || isRequested.current) return;

        isRequested.current = true;
        requestInitialization();

        if (!badgeCodes?.length) requestBadges();
    }, [isWanted, requestInitialization, badgeCodes, requestBadges]);

    return useMemo(
        () =>
            frozen<InventoryState>({
                loaded: isInitialized,
                furni: (groupItems ?? []).map((item) => ({
                    typeId: item.type,
                    kind: item.isWallItem ? 'wall' : 'floor',
                    name: item.name,
                    count: item.getTotalCount(),
                    itemIds: item.items.map((furni) => furni.id)
                })),
                badges: [...(badgeCodes ?? [])]
            }),
        [isInitialized, groupItems, badgeCodes]
    );
};

/** Copies the state of Volt into the store that plugins read. Volt draws it only while plugins are loaded. */
export const PluginStateHost: FC<{}> = () => {
    const player = usePlayer();
    const permissions = usePermissionKeys();
    const room = useRoomState();
    const currencies = useCurrencies();
    const inventory = useInventory();
    const { showSingleBubble, simpleAlert } = useNotificationActions();

    useLayoutEffect(() => pluginState.setState({ player, permissions, room, currencies, inventory }), [player, permissions, room, currencies, inventory]);

    useLayoutEffect(() => {
        setNotificationActions({
            bubble: (message, imageUrl, link) => showSingleBubble(message, 'info', imageUrl || null, link),
            alert: (message, title, link, linkText) => simpleAlert(message, null, link, linkText, title)
        });

        return () => setNotificationActions(null);
    }, [showSingleBubble, simpleAlert]);

    return null;
};
