import type { InventoryFurniTarget } from '../../../../../packages/plugin-sdk';
import { InfiniteGrid } from '@layout/InfiniteGrid';
import { AirSkinButton } from '../../../../common/air/AirSkinButton';
import {
    GetEventDispatcher,
    GetSessionDataManager,
    IRoomSession,
    RoomEngineUseProductEvent,
    RoomObjectCategory,
    RoomPreviewer,
    Vector3d
} from '@volt/renderer';
import { FC, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FaTrashAlt } from 'react-icons/fa';
import {
    attemptItemPlacement,
    DispatchUiEvent,
    FurniCategory,
    getGroupItemKey,
    GroupItem,
    IsTouchLayout,
    LocalizeText,
    localizeWithFallback,
    UnseenItemCategory,
    useVoltLayout
} from '../../../../api';
import { LayoutLimitedEditionCompactPlateView, LayoutRarityLevelView, LayoutRoomPreviewerView } from '../../../../common';
import { CatalogPostMarketplaceOfferEvent, DeleteItemConfirmEvent } from '../../../../events';
import { useInventoryFurni, useInventoryTrade, useInventoryUnseenTracker, useNotification } from '../../../../hooks';
import { VoltButton } from '../../../../layout';
import { usePluginMenu } from '../../../../plugins/PluginSlots';
import { InventoryCategoryEmptyView } from '../InventoryCategoryEmptyView';
import { InventoryInfoTextView } from '../InventoryInfoTextView';
import { InventoryFurnitureItemView } from './InventoryFurnitureItemView';
import { InventoryFurnitureTouchBarView, InventoryFurnitureTouchMenuView, InventoryTouchAction } from './InventoryFurnitureTouchViews';
import { offerGroupItemsToTrade } from './inventoryTradeOffer';

const attemptPlaceMarketplaceOffer = (groupItem: GroupItem) => {
    const item = groupItem.getLastItem();
    if (!item) return false;
    if (!item.sellable) return false;
    DispatchUiEvent(
        new CatalogPostMarketplaceOfferEvent(
            item,
            groupItem.items.filter((groupedItem) => groupedItem.sellable && !groupedItem.locked).map((groupedItem) => groupedItem.id)
        )
    );
};

const attemptDeleteItem = (groupItem: GroupItem) => {
    const item = groupItem.getLastItem();
    if (!item) return;
    DispatchUiEvent(new DeleteItemConfirmEvent(item, groupItem.getTotalCount()));
};

const TOUCH_MENU_WIDTH = 176;

const PET_PRODUCT_CATEGORIES = [
    FurniCategory.PET_SHAMPOO,
    FurniCategory.PET_CUSTOM_PART,
    FurniCategory.PET_CUSTOM_PART_SHAMPOO,
    FurniCategory.PET_SADDLE,
    FurniCategory.MONSTERPLANT_REVIVAL
];

/** The plain data a plugin gets for a furni stack of the inventory. */
const inventoryFurniTarget = (groupItem: GroupItem | null | undefined): InventoryFurniTarget | null =>
    groupItem
        ? { itemId: groupItem.getLastItem()?.id ?? -1, typeId: groupItem.type, kind: groupItem.isWallItem ? 'wall' : 'floor', name: groupItem.name, count: groupItem.getTotalCount() }
        : null;

export const InventoryFurnitureView: FC<{
    roomSession: IRoomSession;
    roomPreviewer: RoomPreviewer;
    filteredGroupItems: GroupItem[];
}> = (props) => {
    const { roomSession = null, roomPreviewer = null, filteredGroupItems = [] } = props;
    const [isVisible, setIsVisible] = useState(false);
    const { groupItems = [], selectedItem = null, setSelectedItem = null, activate = null, deactivate = null } = useInventoryFurni();
    const { resetItems = null } = useInventoryUnseenTracker();
    const { isTrading = false, ownUser = null } = useInventoryTrade();
    const { simpleAlert = null } = useNotification();
    const [offerCount, setOfferCount] = useState('1');
    const layout = useVoltLayout();
    const isTouch = IsTouchLayout(layout);
    const furniRef = useRef<HTMLDivElement>(null);
    const [touchMenu, setTouchMenu] = useState<{ groupItem: GroupItem; position: { left: number; top?: number; bottom?: number } }>(null);
    const closeTouchMenu = useCallback(() => setTouchMenu(null), []);

    const [page, setPage] = useState(0);
    const pageCount = Math.floor(filteredGroupItems.length / 200) + 1;
    const currentPage = Math.min(page, pageCount - 1);

    useEffect(() => {
        setPage(0);
    }, [filteredGroupItems]);

    const pluginItems = usePluginMenu('inventory-furni', useMemo(() => inventoryFurniTarget(selectedItem), [selectedItem]));
    const touchPluginItems = usePluginMenu('inventory-furni', useMemo(() => inventoryFurniTarget(touchMenu?.groupItem), [touchMenu]));
    const tradeableCount = useMemo(() => {
        if (!selectedItem) return 0;
        return selectedItem.items.filter((item) => item.isTradable && !item.locked).length;
    }, [selectedItem]);

    const canUseProductOf = (groupItem: GroupItem) => {
        const item = groupItem?.getLastItem() ?? null;

        return !!roomSession?.isPrivateRoom && !!item && PET_PRODUCT_CATEGORIES.includes(item.category);
    };

    const canUseProduct = canUseProductOf(selectedItem);

    const applyProductOf = (groupItem: GroupItem) => {
        const item = groupItem.getLastItem();

        GetEventDispatcher().dispatchEvent(
            new RoomEngineUseProductEvent(
                RoomEngineUseProductEvent.USE_PRODUCT_FROM_INVENTORY,
                roomSession.roomId,
                -1,
                RoomObjectCategory.FLOOR,
                item.ref,
                item.type
            )
        );
    };

    const useProduct = () => applyProductOf(selectedItem);

    const placeAction = (groupItem: GroupItem): InventoryTouchAction => ({
        key: 'place',
        caption: LocalizeText('inventory.furni.placetoroom'),
        disabled: !roomSession || isTrading || !groupItem.getUnlockedCount(),
        onClick: () => attemptItemPlacement(groupItem)
    });

    const getTouchMenuActions = (groupItem: GroupItem): InventoryTouchAction[] => {
        const actions: InventoryTouchAction[] = [];

        if (isTrading) {
            actions.push({
                key: 'offer',
                caption: LocalizeText('inventory.trading.offer'),
                disabled: !ownUser || ownUser.accepts || !groupItem.items.some((item) => item.isTradable && !item.locked),
                onClick: () => offerGroupItemsToTrade(ownUser, groupItem, 1, simpleAlert)
            });
        } else {
            actions.push(placeAction(groupItem));
        }

        if (groupItem.isSellable && !isTrading) {
            actions.push({ key: 'sell', caption: LocalizeText('inventory.marketplace.sell'), onClick: () => attemptPlaceMarketplaceOffer(groupItem) });
        }

        if (canUseProductOf(groupItem)) {
            actions.push({ key: 'use', caption: LocalizeText('inventory.furni.use'), onClick: () => applyProductOf(groupItem) });
        }

        for (const item of touchPluginItems) actions.push({ key: item.id, caption: item.label, onClick: item.onClick });

        return actions;
    };

    const openTouchMenu = (groupItem: GroupItem, element: HTMLElement) => {
        const container = furniRef.current;

        if (!container) return;

        const bounds = container.getBoundingClientRect();
        const tile = element.getBoundingClientRect();
        const left = Math.max(4, Math.min(tile.left - bounds.left, bounds.width - TOUCH_MENU_WIDTH - 4));
        const isLowerHalf = tile.top + tile.height / 2 > bounds.top + bounds.height / 2;

        setTouchMenu({
            groupItem,
            position: isLowerHalf ? { left, bottom: bounds.bottom - tile.top + 4 } : { left, top: tile.bottom - bounds.top + 4 }
        });
    };

    const recyclableCount = useMemo(() => {
        if (!selectedItem) return 0;
        return selectedItem.items.filter((item) => item.recyclable && !item.locked).length;
    }, [selectedItem]);

    // v75 offertotrade_cnt: the amount stays within 1..tradable count of the selection.
    const [clampedFor, setClampedFor] = useState(tradeableCount);

    if (clampedFor !== tradeableCount) {
        setClampedFor(tradeableCount);
        setOfferCount((prevValue) => String(Math.min(Math.max(1, Number.parseInt(prevValue, 10) || 1), Math.max(1, tradeableCount))));
    }

    const attemptOffer = () => {
        if (!selectedItem) return;

        const count = Math.max(1, Number.parseInt(offerCount, 10) || 1);
        const offered = offerGroupItemsToTrade(ownUser, selectedItem, count, simpleAlert);

        setOfferCount(String(offered || 1));
    };

    useEffect(() => {
        if (!selectedItem || !roomPreviewer) return;
        const furnitureItem = selectedItem.getLastItem();
        if (!furnitureItem) return;

        roomPreviewer.reset(false);

        const isRoomDecoration =
            furnitureItem.category === FurniCategory.WALL_PAPER ||
            furnitureItem.category === FurniCategory.FLOOR ||
            furnitureItem.category === FurniCategory.LANDSCAPE;

        // v75 previews furniture in its own neutral room, not the room the user is standing in.
        let floorType = '110';
        let wallType = 'default';
        let landscapeType = 'default';

        if (isRoomDecoration) {
            floorType = furnitureItem.category === FurniCategory.FLOOR ? selectedItem.stuffData.getLegacyString() : floorType;
            wallType = furnitureItem.category === FurniCategory.WALL_PAPER ? selectedItem.stuffData.getLegacyString() : wallType;
            landscapeType = furnitureItem.category === FurniCategory.LANDSCAPE ? selectedItem.stuffData.getLegacyString() : landscapeType;
            roomPreviewer.updateRoomWallsAndFloorVisibility(true, true);
            roomPreviewer.updateObjectRoom(floorType, wallType, landscapeType);
            if (furnitureItem.category === FurniCategory.LANDSCAPE) {
                const data = GetSessionDataManager().getWallItemDataByName('window_double_default');
                if (data) roomPreviewer.addWallItemIntoRoom(data.id, new Vector3d(90, 0, 0), data.customParams);
            }
            return;
        }

        roomPreviewer.updateObjectRoom(floorType, wallType, landscapeType);
        roomPreviewer.updateRoomWallsAndFloorVisibility(selectedItem.isWallItem, true);
        if (selectedItem.isWallItem) {
            roomPreviewer.addWallItemIntoRoom(selectedItem.type, new Vector3d(90), furnitureItem.stuffData.getLegacyString());
        } else {
            roomPreviewer.addFurnitureIntoRoom(selectedItem.type, new Vector3d(90), selectedItem.stuffData, furnitureItem.extra.toString());
        }
    }, [roomPreviewer, selectedItem]);

    useEffect(() => {
        if (!selectedItem || !selectedItem.hasUnseenItems) return;
        resetItems(
            UnseenItemCategory.FURNI,
            selectedItem.items.map((item) => item.id)
        );
        selectedItem.hasUnseenItems = false;
    }, [selectedItem, resetItems]);

    useEffect(() => {
        if (!isVisible) return;
        const id = activate();
        return () => deactivate(id);
    }, [isVisible, activate, deactivate]);

    useEffect(() => {
        setIsVisible(true);
        return () => setIsVisible(false);
    }, []);

    if (!groupItems || !groupItems.length) {
        return <InventoryCategoryEmptyView desc={LocalizeText('inventory.empty.desc')} title={LocalizeText('inventory.empty.title')} />;
    }

    return (
        <div ref={furniRef} className="volt-inventory-furni">
            <div className="volt-inventory-furni-grid">
                <InfiniteGrid<GroupItem>
                    squareItems
                    classicScrollbar
                    columnCount={6}
                    columnGap={2}
                    rowGap={2}
                    itemKey={getGroupItemKey}
                    itemRender={(item) => (
                        <InventoryFurnitureItemView
                            groupItem={item}
                            isActive={item === selectedItem}
                            onOffer={isTrading ? (groupItem) => offerGroupItemsToTrade(ownUser, groupItem, 1, simpleAlert) : null}
                            onLongPress={isTouch ? openTouchMenu : null}
                            onSelect={setSelectedItem}
                        />
                    )}
                    items={filteredGroupItems.slice(currentPage * 200, (currentPage + 1) * 200)}
                />
                {pageCount > 1 && (
                    <div className="volt-inventory-pages">
                        {Array.from({ length: pageCount }, (_, index) => (
                            <button key={index} type="button" aria-current={index === currentPage ? 'page' : undefined} onClick={() => setPage(index)}>
                                {index}
                            </button>
                        ))}
                    </div>
                )}
            </div>
            {isTouch && selectedItem && (
                <InventoryFurnitureTouchBarView
                    action={
                        isTrading
                            ? {
                                  key: 'offer',
                                  caption: LocalizeText('inventory.trading.offer'),
                                  disabled: !tradeableCount || !ownUser || ownUser.accepts,
                                  onClick: attemptOffer
                              }
                            : placeAction(selectedItem)
                    }
                    groupItem={selectedItem}
                    roomPreviewer={layout === 'phone-landscape' ? roomPreviewer : null}
                    offerCount={offerCount}
                    recyclableCount={recyclableCount}
                    tradeableCount={tradeableCount}
                    onOfferCountChange={isTrading ? setOfferCount : null}
                />
            )}
            {isTouch && touchMenu && (
                <InventoryFurnitureTouchMenuView
                    actions={getTouchMenuActions(touchMenu.groupItem)}
                    position={touchMenu.position}
                    title={touchMenu.groupItem.name}
                    onClose={closeTouchMenu}
                />
            )}
            <div className="volt-inventory-furni-preview">
                <div
                    className="volt-inventory-furni-preview-stage"
                    onPointerDown={(event) => {
                        if (event.button !== 0 || !roomSession || !selectedItem) return;
                        if ([FurniCategory.FLOOR, FurniCategory.WALL_PAPER, FurniCategory.LANDSCAPE].includes(selectedItem.category)) return;
                        attemptItemPlacement(selectedItem);
                    }}
                >
                    <LayoutRoomPreviewerView
                        fitParent
                        roomPreviewer={isTouch ? null : roomPreviewer}
                        onPreviewClick={() => {
                            if (roomSession) attemptItemPlacement(selectedItem);
                        }}
                    />
                    {selectedItem && (
                        <div className="volt-inventory-furni-status">
                            <div
                                className={`volt-inventory-furni-status-icon ${tradeableCount > 0 ? 'is-trade' : 'is-no-trade'}`}
                                title={
                                    tradeableCount > 0
                                        ? LocalizeText('inventory.furni.trading.is_tradable', ['amount'], [String(tradeableCount)])
                                        : LocalizeText('inventory.furni.trading.is_not_tradable')
                                }
                            >
                                {tradeableCount > 0 && <span className="volt-inventory-furni-status-count is-trade-count">{tradeableCount}</span>}
                            </div>
                            <div
                                className={`volt-inventory-furni-status-icon ${recyclableCount > 0 ? 'is-recycle' : 'is-no-recycle'}`}
                                title={
                                    recyclableCount > 0
                                        ? LocalizeText('inventory.furni.recycling.is_recyclable', ['amount'], [String(recyclableCount)])
                                        : LocalizeText('inventory.furni.recycling.is_not_recyclable')
                                }
                            >
                                {recyclableCount > 0 && <span className="volt-inventory-furni-status-count is-recycle-count">{recyclableCount}</span>}
                            </div>
                        </div>
                    )}
                    {selectedItem && selectedItem.stuffData.isUnique && (
                        <LayoutLimitedEditionCompactPlateView
                            className="top-2 inset-e-2"
                            position="absolute"
                            uniqueNumber={selectedItem.stuffData.uniqueNumber}
                            uniqueSeries={selectedItem.stuffData.uniqueSeries}
                        />
                    )}
                    {selectedItem && selectedItem.stuffData.rarityLevel > -1 && (
                        <LayoutRarityLevelView className="top-2 inset-e-2" level={selectedItem.stuffData.rarityLevel} position="absolute" />
                    )}
                </div>
                {selectedItem && (
                    <div className="volt-inventory-furni-details">
                        <InventoryInfoTextView className="volt-inventory-furni-name" textStyle="u_bold" text={selectedItem.name} width={190} />
                        <InventoryInfoTextView className="volt-inventory-furni-desc" maxHeight={45} text={selectedItem.description} width={190} />
                        <div className="volt-inventory-furni-actions">
                            <AirSkinButton
                                disabled={!roomSession || isTrading || !selectedItem.getUnlockedCount()}
                                className="volt-inventory-btn-place"
                                onClick={() => attemptItemPlacement(selectedItem)}
                                height={22}
                                caption={LocalizeText('inventory.furni.placetoroom')}
                            />
                            <div className="volt-inventory-preview-controls">
                                <button type="button" onClick={() => roomPreviewer?.changeRoomObjectDirection()}>
                                    {localizeWithFallback('widget.furniture.button.rotate', 'Rotate')}
                                </button>
                                <button type="button" onClick={() => roomPreviewer?.changeRoomObjectState()}>
                                    {localizeWithFallback('widget.furniture.button.use', 'Use')}
                                </button>
                            </div>
                            {pluginItems.length > 0 && (
                                <div className="volt-inventory-preview-controls">
                                    {pluginItems.map((item) => (
                                        <button key={item.id} type="button" data-volt-plugin-entry={item.id} onClick={item.onClick}>
                                            {item.label}
                                        </button>
                                    ))}
                                </div>
                            )}
                            {isTrading && (
                                <div className="volt-inventory-offer">
                                    <input
                                        className="volt-inventory-offer-count"
                                        aria-label={LocalizeText('inventory.trading.offer')}
                                        inputMode="numeric"
                                        value={offerCount}
                                        onChange={(event) => setOfferCount(event.target.value)}
                                    />
                                    <AirSkinButton
                                        disabled={!tradeableCount || !ownUser || ownUser.accepts}
                                        className="volt-inventory-btn-offer"
                                        onClick={attemptOffer}
                                        height={22}
                                        widthMin={60}
                                        caption={LocalizeText('inventory.trading.offer')}
                                    />
                                </div>
                            )}
                            {selectedItem.isSellable && !isTrading && (
                                <AirSkinButton
                                    className="volt-inventory-btn-sell"
                                    onClick={() => attemptPlaceMarketplaceOffer(selectedItem)}
                                    height={22}
                                    caption={LocalizeText('inventory.marketplace.sell')}
                                />
                            )}
                            {canUseProduct && (
                                <VoltButton className="volt-inventory-btn-use" onClick={useProduct}>
                                    {LocalizeText('inventory.furni.use')}
                                </VoltButton>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};
