import {
    GetRoomEngine,
    GetSessionDataManager,
    IFurnitureData,
    IGetImageListener,
    PetFigureData,
    RoomEngineTriggerWidgetEvent,
    RoomObjectCategory,
    RoomObjectVariable,
    RoomSessionPresentEvent,
    Vector3d
} from '@volt/renderer';
import { useMemo, useRef, useState } from 'react';
import floorIcon from '../../../../assets/images/room-widgets/present-widget/packagecard-icon-floor.png';
import clubIcon from '../../../../assets/images/room-widgets/present-widget/packagecard-icon-hc.png';
import landscapeIcon from '../../../../assets/images/room-widgets/present-widget/packagecard-icon-landscape.png';
import wallpaperIcon from '../../../../assets/images/room-widgets/present-widget/packagecard-icon-wallpaper.png';
import { IsOwnerOfFurniture, LocalizeText, ProductTypeEnum } from '../../../../api';
import { useVoltEvent } from '../../../events';
import { useFurniRemovedEvent } from '../../engine';
import { useRoom } from '../../useRoom';

const FLOOR: string = 'floor';
const WALLPAPER: string = 'wallpaper';
const LANDSCAPE: string = 'landscape';
const POSTER: string = 'poster';

const useFurniturePresentWidgetState = () => {
    const [objectId, setObjectId] = useState(-1);
    const [classId, setClassId] = useState(-1);
    const [itemType, setItemType] = useState<string>(null);
    const [text, setText] = useState<string>(null);
    const [isOwnerOfFurniture, setIsOwnerOfFurniture] = useState(false);
    const [senderName, setSenderName] = useState<string>(null);
    const [senderFigure, setSenderFigure] = useState<string>(null);
    const [isTrustedSender, setIsTrustedSender] = useState(false);
    const [placedItemId, setPlacedItemId] = useState(-1);
    const [placedItemType, setPlacedItemType] = useState<string>(null);
    const [placedInRoom, setPlacedInRoom] = useState(false);
    const [imageUrl, setImageUrl] = useState<string>(null);
    const openingRef = useRef(false);
    const { roomSession = null } = useRoom();

    // PresentFurniWidget.hideInterface keeps the present while it is being opened, so its contents still show.
    const hide = () => {
        setObjectId(-1);
        setClassId(-1);
        setItemType(null);
        setText(null);
        setIsOwnerOfFurniture(false);
        setSenderName(null);
        setSenderFigure(null);
        setIsTrustedSender(false);
        setPlacedItemId(-1);
        setPlacedItemType(null);
        setPlacedInRoom(false);
        setImageUrl(null);
    };

    const onClose = () => {
        openingRef.current = false;
        hide();
    };

    const openPresent = () => {
        if (objectId === -1) return;

        openingRef.current = true;
        roomSession.openGift(objectId);

        GetRoomEngine().changeObjectModelData(
            GetRoomEngine().activeRoomId,
            objectId,
            RoomObjectCategory.FLOOR,
            RoomObjectVariable.FURNITURE_DISABLE_PICKING_ANIMATION,
            1
        );
    };

    const imageListener: IGetImageListener = useMemo(() => {
        // async fix image
        return {
            imageReady: (result) => {
                (async () => {
                    const image = await result.getImage();

                    if (image) setImageUrl(image.src);
                })();
            },
            imageFailed: () => {
                // no-op
            }
        };
    }, []);

    useVoltEvent<RoomSessionPresentEvent>(RoomSessionPresentEvent.RSPE_PRESENT_OPENED, (event) => {
        // AIR opens no gift window for a chat style; the chat style notification tells the player.
        if (!openingRef.current) return;

        openingRef.current = false;
        if (event.itemType === ProductTypeEnum.CHAT_STYLE) return;

        let furniData: IFurnitureData = null;

        if (event.itemType === ProductTypeEnum.FLOOR) {
            furniData = GetSessionDataManager().getFloorItemData(event.classId);
        } else if (event.itemType === ProductTypeEnum.WALL) {
            furniData = GetSessionDataManager().getWallItemData(event.classId);
        }

        let isOwnerOfFurni = false;

        if (event.placedInRoom) {
            const roomObject = GetRoomEngine().getRoomObject(roomSession.roomId, event.placedItemId, RoomObjectCategory.FLOOR);

            if (roomObject) isOwnerOfFurni = IsOwnerOfFurniture(roomObject);
        }

        switch (event.itemType) {
            case ProductTypeEnum.WALL: {
                if (furniData) {
                    switch (furniData.className) {
                        case FLOOR:
                            setText(LocalizeText('inventory.furni.item.floor.name'));
                            setImageUrl(floorIcon);
                            break;
                        case LANDSCAPE:
                            setText(LocalizeText('inventory.furni.item.landscape.name'));
                            setImageUrl(landscapeIcon);
                            break;
                        case WALLPAPER:
                            setText(LocalizeText('inventory.furni.item.wallpaper.name'));
                            setImageUrl(wallpaperIcon);
                            break;
                        case POSTER: {
                            const productCode = event.productCode;

                            let extras: string = null;

                            if (productCode.indexOf('poster') === 0) extras = productCode.replace('poster', '');

                            const productData = GetSessionDataManager().getProductData(productCode);

                            let name: string = null;

                            if (productData) name = productData.name;
                            else if (furniData) name = furniData.name;

                            setText(name);
                            setImageUrl(GetRoomEngine().getFurnitureWallIconUrl(event.classId, extras));

                            break;
                        }
                        default: {
                            setText(furniData.name || null);
                            setImageUrl(GetRoomEngine().getFurnitureWallIconUrl(event.classId));
                            break;
                        }
                    }
                }

                break;
            }
            case ProductTypeEnum.HABBO_CLUB:
                setText(LocalizeText('widget.furni.present.hc'));
                setImageUrl(clubIcon);
                break;
            default: {
                if (event.placedItemType === ProductTypeEnum.PET) {
                    const petfigureString = event.petFigureString;

                    if (petfigureString && petfigureString.length) {
                        const petFigureData = new PetFigureData(petfigureString);

                        (async () => {
                            const petImage = GetRoomEngine().getRoomObjectPetImage(
                                petFigureData.typeId,
                                petFigureData.paletteId,
                                petFigureData.color,
                                new Vector3d(90),
                                64,
                                imageListener,
                                true,
                                0,
                                petFigureData.customParts
                            );

                            if (petImage) setImageUrl((await petImage.getImage()).src);
                        })();
                    }
                } else {
                    (async () => {
                        const furniImage = GetRoomEngine().getFurnitureFloorImage(event.classId, new Vector3d(90), 64, imageListener);

                        if (furniImage) setImageUrl((await furniImage.getImage()).src);
                    })();
                }

                const productData = GetSessionDataManager().getProductData(event.productCode);

                setText((productData && productData.name) || furniData.name);
                break;
            }
        }

        setObjectId(0);
        setClassId(event.classId);
        setItemType(event.itemType);
        setIsOwnerOfFurniture(isOwnerOfFurni);
        setPlacedItemId(event.placedItemId);
        setPlacedItemType(event.placedItemType);
        setPlacedInRoom(event.placedInRoom);
    });

    useVoltEvent<RoomEngineTriggerWidgetEvent>(RoomEngineTriggerWidgetEvent.REQUEST_PRESENT, (event) => {
        const roomObject = GetRoomEngine().getRoomObject(event.roomId, event.objectId, event.category);

        if (!roomObject) return null;

        onClose();

        setObjectId(event.objectId);
        setClassId(-1);
        setText(roomObject.model.getValue<string>(RoomObjectVariable.FURNITURE_DATA) || '');
        setIsOwnerOfFurniture(IsOwnerOfFurniture(roomObject));
        setSenderName(roomObject.model.getValue<string>(RoomObjectVariable.FURNITURE_PURCHASER_NAME) || null);
        setSenderFigure(roomObject.model.getValue<string>(RoomObjectVariable.FURNITURE_PURCHASER_FIGURE) || null);
        setIsTrustedSender(roomObject.model.getValue<number>('furniture_trusted_sender') === 1);
    });

    useVoltEvent<RoomEngineTriggerWidgetEvent>(RoomEngineTriggerWidgetEvent.REQUEST_ECOTRONBOX, onClose);

    useFurniRemovedEvent(objectId !== -1, (event) => {
        if (event.id === objectId) hide();

        if (event.id === placedItemId) {
            if (placedInRoom) setPlacedInRoom(false);
        }
    });

    return {
        objectId,
        classId,
        itemType,
        text,
        isOwnerOfFurniture,
        senderName,
        senderFigure,
        isTrustedSender,
        placedItemId,
        placedItemType,
        placedInRoom,
        imageUrl,
        openPresent,
        onClose
    };
};

export const useFurniturePresentWidget = useFurniturePresentWidgetState;
