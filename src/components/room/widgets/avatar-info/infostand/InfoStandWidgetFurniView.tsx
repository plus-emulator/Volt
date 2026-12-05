import {
    CrackableDataType,
    CreateLinkEvent,
    FurnitureFloorUpdateEvent,
    GetRoomEngine,
    GetSoundManager,
    GroupInformationComposer,
    GroupInformationEvent,
    NowPlayingEvent,
    RoomControllerLevel,
    RoomObjectCategory,
    RoomObjectOperationType,
    RoomObjectVariable,
    RoomRemoveBackgroundComposer,
    RoomWidgetEnumItemExtradataParameter,
    RoomWidgetFurniInfoUsagePolicyEnum,
    SetObjectDataMessageComposer,
    SongInfoReceivedEvent,
    UpdateFurniturePositionComposer
} from '@volt/renderer';
import { FC, ReactNode, useCallback, useEffect, useMemo, useState } from 'react';
import { FaEraser } from 'react-icons/fa';
import { GrFormNextLink, GrRotateLeft, GrRotateRight } from 'react-icons/gr';
import {
    AvatarInfoFurni,
    GetConfigurationValue,
    DispatchUiEvent,
    GetGroupInformation,
    IPhotoData,
    IsOwnerOfFurniture,
    isSafeExternalUrl,
    LocalizeText,
    localizeWithFallback,
    RoomWidgetFurnitureRecolorEvent,
    SendMessageComposer
} from '../../../../../api';
import { IsTouchLayout, useVoltLayout } from '../../../../../api/touch';
import rotateIcon from '../../../../../assets/images/wired/icon_wired_rotate_clockwise.png';
import moveIcon from '../../../../../assets/images/infostand/furni-place.png';
import shopIcon from '../../../../../assets/images/infostand/furni-shop.png';
import pickupIcon from '../../../../../assets/images/inventory/air/thumb-icon-recycle.png';
import {
    Button,
    Column,
    Flex,
    LayoutBadgeImageView,
    LayoutCurrencyIcon,
    LayoutLimitedEditionCompactPlateView,
    LayoutRarityLevelView,
    LayoutRoomObjectImageView,
    PIXEL_ART_RENDERING,
    Text,
    UserProfileIconView
} from '../../../../../common';
import { HasPermission, Permission } from '../../../../../api/permissions';
import { useFurniPickupGuard, useHasPermission, useMessageEvent, useVoltEvent, useRoom, useWiredTools } from '../../../../../hooks';
import { useWiredLabelsStore } from '../../../../../hooks/rooms/widgets/useWiredLabelsState';
import { VoltInput } from '../../../../../layout';
import { PluginInfoStandPartsView, usePluginInfoStandItems } from '../../../../../plugins/PluginSlots';
import { ImagePositionEditorView } from './ImagePositionEditorView';
import { TouchInfoSheetView, TouchSheetButton } from './TouchInfoSheetView';

interface InfoStandWidgetFurniViewProps {
    avatarInfo: AvatarInfoFurni;
    onClose: () => void;
}

const PICKUP_MODE_NONE: number = 0;
const PICKUP_MODE_EJECT: number = 1;
const PICKUP_MODE_FULL: number = 2;

const removeLandscapeLabel = () => {
    const localized = LocalizeText('infostand.button.remove_landscape');

    return !localized || localized === 'infostand.button.remove_landscape' ? 'Remove Landscape' : localized;
};

function formatPlantDuration(totalSeconds: number): string {
    const seconds = Math.max(0, Math.floor(totalSeconds));
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (hours > 0) return `${hours}h ${minutes}m`;
    if (minutes > 0) return `${minutes}m ${secs}s`;

    return `${secs}s`;
}

// v75 renders the info stand picture with the placed object's own direction.
function getObjectImageDirection(roomId: number, objectId: number, category: number) {
    const roomObject = GetRoomEngine().getRoomObject(roomId, objectId, category);

    return roomObject ? (roomObject.getDirection().x / 45 + 2) % 8 : 2;
}

function getValidRoomObjectDirection(roomObject: any, isPositive: boolean) {
    if (!roomObject || !roomObject.model) return 0;

    let allowedDirections: number[] = [];

    if (roomObject.type === 'monster_plant') {
        allowedDirections = roomObject.model.getValue('pet_allowed_directions');
    } else {
        allowedDirections = roomObject.model.getValue('furniture_allowed_directions');
    }

    let direction = roomObject.getDirection().x;

    if (allowedDirections && allowedDirections.length) {
        let index = allowedDirections.indexOf(direction);

        if (index < 0) {
            index = 0;

            for (let i = 0; i < allowedDirections.length; i++) {
                if (direction <= allowedDirections[i]) break;

                index++;
            }

            index = index % allowedDirections.length;
        }

        if (isPositive) {
            index = (index + 1) % allowedDirections.length;
        } else {
            index = (index - 1 + allowedDirections.length) % allowedDirections.length;
        }

        direction = allowedDirections[index];
    }

    return direction;
}

export const InfoStandWidgetFurniView: FC<InfoStandWidgetFurniViewProps> = (props) => {
    const { avatarInfo = null, onClose = null } = props;
    const { roomSession = null } = useRoom();
    const isTouch = IsTouchLayout(useVoltLayout());
    const { openInspectionForFurni, showInspectButton, roomSettings, accountPreferences } = useWiredTools();
    const playTestMode = !!accountPreferences?.playTestMode;
    const hasWiredLabel = useWiredLabelsStore((state) => !!avatarInfo && state.labels[avatarInfo.id] !== undefined);
    const openWiredLabelSettings = useWiredLabelsStore((state) => state.openSettings);
    const pluginItems = usePluginInfoStandItems(avatarInfo);

    const externalImagePhotoUrl = useMemo(() => {
        if (!avatarInfo || !roomSession) return null;

        const roomObject = GetRoomEngine().getRoomObject(roomSession.roomId, avatarInfo.id, avatarInfo.category);

        if (!roomObject || roomObject.type.indexOf('external_image') !== 0) return null;

        try {
            const photoData = JSON.parse(roomObject.model.getValue<string>(RoomObjectVariable.FURNITURE_DATA)) as IPhotoData;
            const photoUrl = photoData?.w ?? null;

            return photoUrl && isSafeExternalUrl(photoUrl) ? photoUrl : null;
        } catch {
            return null;
        }
    }, [avatarInfo, roomSession]);
    const [pickupMode, setPickupMode] = useState(0);
    const [canMove, setCanMove] = useState(false);
    const [canRotate, setCanRotate] = useState(false);
    const [canUse, setCanUse] = useState(false);
    const { pickupRoomObject } = useFurniPickupGuard();
    const [canRemoveBackground, setCanRemoveBackground] = useState(false);
    const [canRecolor, setCanRecolor] = useState(false);
    const [furniKeys, setFurniKeys] = useState<string[]>([]);
    const [furniValues, setFurniValues] = useState<string[]>([]);
    const [customKeys, setCustomKeys] = useState<string[]>([]);
    const [customValues, setCustomValues] = useState<string[]>([]);
    const [isCrackable, setIsCrackable] = useState(false);
    const [crackableHits, setCrackableHits] = useState(0);
    const [crackableTarget, setCrackableTarget] = useState(0);
    const [isPlant, setIsPlant] = useState(false);
    const [plantWaterSeconds, setPlantWaterSeconds] = useState(0);
    const [plantDeathSeconds, setPlantDeathSeconds] = useState(0);
    const [plantDead, setPlantDead] = useState(false);
    const plantClassnames = GetConfigurationValue<string[]>('furni.plant.classnames', []) ?? [];
    const [godMode, setGodMode] = useState(false);
    const [canSeeFurniId, setCanSeeFurniId] = useState(false);
    // InfoStandFurniView.groupName / groupBadgeId: both come from the group details (onGroupDetails), not from the furni's stuff data.
    const [groupName, setGroupName] = useState<string>(null);
    const [groupBadge, setGroupBadge] = useState<string>(null);
    const [isJukeBox, setIsJukeBox] = useState<boolean>(false);
    const [isSongDisk, setIsSongDisk] = useState<boolean>(false);
    const [isBranded, setIsBranded] = useState<boolean>(false);
    const [showPositionEditor, setShowPositionEditor] = useState<boolean>(false);
    const [songId, setSongId] = useState<number>(-1);
    const [songName, setSongName] = useState<string>('');
    const [songCreator, setSongCreator] = useState<string>('');
    const [dropdownOpen, setDropdownOpen] = useState(sessionStorage.getItem('dropdownOpen') === 'true');
    const [furniLocationZ, setFurniLocationZ] = useState<number>(null);
    // A Wired copy hides its owner: "Temporary Furni" with the Wired icon and no profile link (AIR InfoStandFurniView.as:395-408, 630-633).
    // A Builders Club furni names the warehouse instead (InfoStandFurniView.as:381-392): the bcw icon, builder.catalog.title, and a
    // click opens the warehouse.
    const showOwnerProfileIcon = useMemo(
        () => !!avatarInfo && !avatarInfo.isTemporary && !avatarInfo.isBuildersClub && avatarInfo.ownerId > 0,
        [avatarInfo]
    );

    const sendUpdate = useCallback(
        (deltaX: number, deltaY: number, newZ: number = 0, deltaDirection: number = 0) => {
            if (!avatarInfo) return;

            const roomId = GetRoomEngine().activeRoomId;
            const roomObject = GetRoomEngine().getRoomObject(roomId, avatarInfo.id, avatarInfo.category);

            if (!roomObject) return;

            const newX = roomObject.getLocation().x + deltaX;
            const newY = roomObject.getLocation().y + deltaY;
            const currentDirection = roomObject.getDirection().x;

            const newDirection = deltaDirection !== 0 ? getValidRoomObjectDirection(roomObject, deltaDirection > 0) / 45 : currentDirection / 45;

            SendMessageComposer(new UpdateFurniturePositionComposer(avatarInfo.id, newX, newY, Math.round(newZ * 10000), newDirection));
        },
        [avatarInfo]
    );

    const handleHeightChange = useCallback(
        (event: React.ChangeEvent<HTMLInputElement>) => {
            let newZ = parseFloat(event.target.value);

            if (isNaN(newZ) || newZ < 0) newZ = 0;
            else if (newZ > 40) newZ = 40;

            setFurniLocationZ(newZ);
            sendUpdate(0, 0, newZ, 0);
        },
        [sendUpdate]
    );

    const handleHeightBlur = useCallback(
        (event: React.FocusEvent<HTMLInputElement>) => {
            let newZ = parseFloat(event.target.value);

            if (isNaN(newZ) || newZ < 0) newZ = 0;
            else if (newZ > 40) newZ = 40;

            newZ = parseFloat(newZ.toFixed(4));
            setFurniLocationZ(newZ);
            sendUpdate(0, 0, newZ, 0);
        },
        [sendUpdate]
    );

    const adjustHeight = useCallback(
        (amount: number) => {
            let newZ = (furniLocationZ ?? 0) + amount;

            if (newZ < 0) newZ = 0;
            else if (newZ > 40) newZ = 40;

            newZ = parseFloat(newZ.toFixed(4));
            setFurniLocationZ(newZ);
            sendUpdate(0, 0, newZ, 0);
        },
        [furniLocationZ, sendUpdate]
    );

    useVoltEvent<NowPlayingEvent>(
        NowPlayingEvent.NPE_SONG_CHANGED,
        (event) => {
            setSongId(event.id);
        },
        isJukeBox || isSongDisk
    );

    useVoltEvent<NowPlayingEvent>(
        SongInfoReceivedEvent.SIR_TRAX_SONG_INFO_RECEIVED,
        (event) => {
            if (event.id !== songId) return;

            const songInfo = GetSoundManager().musicController.getSongInfo(event.id);

            if (!songInfo) return;

            setSongName(songInfo.name);
            setSongCreator(songInfo.creator);
        },
        isJukeBox || isSongDisk
    );

    useEffect(() => {
        let pickupMode = PICKUP_MODE_NONE;
        let canMove = false;
        let canRotate = false;
        let canUse = false;
        let furniKeyss: string[] = [];
        let furniValuess: string[] = [];
        let customKeyss: string[] = [];
        let customValuess: string[] = [];
        let isCrackable = false;
        let crackableHits = 0;
        let crackableTarget = 0;
        let isPlant = false;
        let plantWaterSeconds = 0;
        let plantDeathSeconds = 0;
        let plantDead = false;
        let godMode = false;
        let canSeeFurniId = false;
        let furniIsJukebox = false;
        let furniIsSongDisk = false;
        let furniSongId = -1;

        const roomObjForLocation = GetRoomEngine().getRoomObject(
            roomSession.roomId,
            avatarInfo.id,
            avatarInfo.isWallItem ? RoomObjectCategory.WALL : RoomObjectCategory.FLOOR
        );
        const location = roomObjForLocation?.getLocation();

        if (location) {
            setFurniLocationZ(location.z);
        }

        const isValidController = avatarInfo.roomControllerLevel >= RoomControllerLevel.GUEST;

        let removeBackgroundAllowed = false;

        if (isValidController || avatarInfo.isOwner || avatarInfo.isRoomOwner || avatarInfo.isAnyRoomController) {
            canMove = true;
            canRotate = !avatarInfo.isWallItem;
            if (avatarInfo.roomControllerLevel >= RoomControllerLevel.MODERATOR) godMode = true;

            if (avatarInfo.isWallItem) {
                const maskType = roomObjForLocation?.model?.getValue<string>(RoomObjectVariable.FURNITURE_PLANE_MASK_TYPE);

                if (maskType && maskType.length) removeBackgroundAllowed = true;
            }
        }

        if (avatarInfo.isAnyRoomController) {
            canSeeFurniId = true;
        }

        // AIR InfoStandFurniView.as:643: floor furni with a recolorable colour, outside play test, for rights holders.
        const recolorableColor = roomObjForLocation?.model?.getValue<number>(RoomObjectVariable.FURNITURE_RECOLORABLE_COLOR);
        const recolorAllowed =
            !avatarInfo.isWallItem &&
            !playTestMode &&
            typeof recolorableColor === 'number' &&
            !isNaN(recolorableColor) &&
            (avatarInfo.roomControllerLevel >= RoomControllerLevel.GUEST || avatarInfo.isRoomOwner || avatarInfo.isAnyRoomController);

        if (
            avatarInfo.usagePolicy === RoomWidgetFurniInfoUsagePolicyEnum.EVERYBODY ||
            (avatarInfo.usagePolicy === RoomWidgetFurniInfoUsagePolicyEnum.CONTROLLER && isValidController) ||
            (avatarInfo.extraParam === RoomWidgetEnumItemExtradataParameter.JUKEBOX && isValidController) ||
            (avatarInfo.extraParam === RoomWidgetEnumItemExtradataParameter.USABLE_PRODUCT && isValidController)
        )
            canUse = true;

        if (avatarInfo.extraParam) {
            if (avatarInfo.extraParam === RoomWidgetEnumItemExtradataParameter.CRACKABLE_FURNI) {
                const stuffData = avatarInfo.stuffData as CrackableDataType;

                canUse = true;

                if (roomObjForLocation && plantClassnames.indexOf(roomObjForLocation.type) >= 0) {
                    isPlant = true;
                    const rawDeath = stuffData?.target ?? 0;
                    plantDead = rawDeath < 0;
                    plantWaterSeconds = Math.max(0, stuffData?.hits ?? 0);
                    plantDeathSeconds = plantDead ? 0 : rawDeath;
                } else {
                    isCrackable = true;
                    crackableHits = stuffData?.hits ?? 0;
                    crackableTarget = stuffData?.target ?? 0;
                }
            } else if (avatarInfo.extraParam === RoomWidgetEnumItemExtradataParameter.JUKEBOX) {
                const playlist = GetSoundManager().musicController.getRoomItemPlaylist();

                if (playlist) {
                    furniSongId = playlist.currentSongId;
                }

                furniIsJukebox = true;
            } else if (avatarInfo.extraParam.indexOf(RoomWidgetEnumItemExtradataParameter.SONGDISK) === 0) {
                furniSongId = parseInt(avatarInfo.extraParam.substr(RoomWidgetEnumItemExtradataParameter.SONGDISK.length));

                furniIsSongDisk = true;
            }

            // Shown to the role permission the server checks before it saves them.
            if (HasPermission(Permission.RoomItemSaveBrandingItems)) {
                const extraParam = avatarInfo.extraParam.substr(RoomWidgetEnumItemExtradataParameter.BRANDING_OPTIONS.length);

                if (extraParam) {
                    const parts = extraParam.split('\t');

                    for (const part of parts) {
                        // A value may hold '=' (an image address with a query string): split on the first one only.
                        const separator = part.indexOf('=');

                        if (separator > 0) {
                            furniKeyss.push(part.substring(0, separator));
                            furniValuess.push(part.substring(separator + 1));
                        }
                    }
                }
            }
        }

        if (godMode) {
            const roomObject = GetRoomEngine().getRoomObject(
                roomSession.roomId,
                avatarInfo.id,
                avatarInfo.isWallItem ? RoomObjectCategory.WALL : RoomObjectCategory.FLOOR
            );

            if (roomObject) {
                const customVariables = roomObject.model.getValue<string[]>(RoomObjectVariable.FURNITURE_CUSTOM_VARIABLES);
                const furnitureData = roomObject.model.getValue<{ [index: string]: string }>(RoomObjectVariable.FURNITURE_DATA);

                if (customVariables && customVariables.length) {
                    for (const customVariable of customVariables) {
                        customKeyss.push(customVariable);
                        customValuess.push(furnitureData[customVariable] || '');
                    }
                }
            }
        }

        if (avatarInfo.isOwner || avatarInfo.isAnyRoomController) pickupMode = PICKUP_MODE_FULL;
        else if (avatarInfo.isRoomOwner || avatarInfo.roomControllerLevel >= RoomControllerLevel.GUILD_ADMIN) pickupMode = PICKUP_MODE_EJECT;

        if (avatarInfo.isStickie) pickupMode = PICKUP_MODE_NONE;

        setPickupMode(pickupMode);
        setCanMove(canMove);
        setCanRotate(canRotate);
        setCanUse(canUse);
        setCanRemoveBackground(removeBackgroundAllowed);
        setCanRecolor(recolorAllowed);
        setFurniKeys(furniKeyss);
        setFurniValues(furniValuess);
        setCustomKeys(customKeyss);
        setCustomValues(customValuess);
        setIsCrackable(isCrackable);
        setCrackableHits(crackableHits);
        setCrackableTarget(crackableTarget);
        setIsPlant(isPlant);
        setPlantWaterSeconds(plantWaterSeconds);
        setPlantDeathSeconds(plantDeathSeconds);
        setPlantDead(plantDead);
        setGodMode(godMode);
        setCanSeeFurniId(canSeeFurniId);
        setGroupName(null);
        setGroupBadge(null);
        setIsJukeBox(furniIsJukebox);
        setIsSongDisk(furniIsSongDisk);
        setSongId(furniSongId);
        setIsBranded(!!avatarInfo.extraParam && avatarInfo.extraParam.indexOf(RoomWidgetEnumItemExtradataParameter.BRANDING_OPTIONS) === 0);

        if (avatarInfo.groupId) SendMessageComposer(new GroupInformationComposer(avatarInfo.groupId, false));
    }, [roomSession, avatarInfo, playTestMode]);

    // InfoStandWidgetHandler.onGroupDetails: any details of the furni's group fill its badge and name, also the ones a click on them asked for.
    useMessageEvent<GroupInformationEvent>(GroupInformationEvent, (event) => {
        const parser = event.getParser();

        if (!avatarInfo || avatarInfo.groupId !== parser.id) return;

        setGroupBadge(parser.badge);
        setGroupName(parser.title);
    });

    useMessageEvent<FurnitureFloorUpdateEvent>(FurnitureFloorUpdateEvent, (event) => {
        const parser = event.getParser();
        const item = parser.item;

        if (!avatarInfo || item.itemId !== avatarInfo.id) return;

        setFurniLocationZ(item.z);

        if (isPlant) {
            const data = item.data as CrackableDataType;

            if (data) {
                const rawDeath = data.target ?? 0;
                const dead = rawDeath < 0;

                setPlantDead(dead);
                setPlantWaterSeconds(Math.max(0, data.hits ?? 0));
                setPlantDeathSeconds(dead ? 0 : rawDeath);
            }
        }
    });

    useEffect(() => {
        const songInfo = GetSoundManager().musicController.getSongInfo(songId);

        setSongName(songInfo?.name ?? '');
        setSongCreator(songInfo?.creator ?? '');
    }, [songId]);

    useEffect(() => {
        if (!isPlant || plantDead) return;

        const handle = setInterval(() => {
            setPlantWaterSeconds((seconds) => (seconds > 0 ? seconds - 1 : 0));
            setPlantDeathSeconds((seconds) => (seconds > 0 ? seconds - 1 : 0));
        }, 1000);

        return () => clearInterval(handle);
    }, [isPlant, plantDead]);

    const onFurniSettingChange = useCallback(
        (index: number, value: string) => {
            const clone = Array.from(furniValues);

            clone[index] = value;

            setFurniValues(clone);
        },
        [furniValues]
    );

    const onCustomVariableChange = useCallback(
        (index: number, value: string) => {
            const clone = Array.from(customValues);

            clone[index] = value;

            setCustomValues(clone);
        },
        [customValues]
    );

    const getBrandingOffset = useCallback(
        (key: string): number => {
            const index = furniKeys.indexOf(key);
            if (index < 0) return 0;
            const value = parseInt(furniValues[index]);
            return isNaN(value) ? 0 : value;
        },
        [furniKeys, furniValues]
    );

    const hasBrandingOffsets = isBranded && furniKeys.indexOf('offsetX') >= 0;

    const savePositionEditor = useCallback(
        (x: number, y: number, z: number, scale: number, alpha: number) => {
            const map = new Map<string, string>();
            const clone = Array.from(furniValues);
            let hasScale = false;
            let hasAlpha = false;

            for (let i = 0; i < furniKeys.length; i++) {
                const key = furniKeys[i];
                let value = furniValues[i];

                if (key === 'offsetX') value = String(x);
                else if (key === 'offsetY') value = String(y);
                else if (key === 'offsetZ') value = String(z);
                else if (key === 'scale') {
                    value = String(scale);
                    hasScale = true;
                } else if (key === 'alpha') {
                    value = String(alpha);
                    hasAlpha = true;
                }

                clone[i] = value;
                map.set(key, value);
            }

            if (!hasScale) map.set('scale', String(scale));
            if (!hasAlpha) map.set('alpha', String(alpha));

            GetRoomEngine().modifyRoomObjectDataWithMap(avatarInfo.id, avatarInfo.category, RoomObjectOperationType.OBJECT_SAVE_STUFF_DATA, map);
            setFurniValues(clone);
        },
        [avatarInfo, furniKeys, furniValues]
    );

    const processButtonAction = useCallback(
        (action: string) => {
            if (!action || action === '') return;

            let objectData: string = null;

            switch (action) {
                case 'buy_one':
                    if (isTouch) onClose();
                    CreateLinkEvent(`catalog/open/offerId/${avatarInfo.purchaseOfferId}`);
                    return;
                case 'move':
                    GetRoomEngine().processRoomObjectOperation(avatarInfo.id, avatarInfo.category, RoomObjectOperationType.OBJECT_MOVE);
                    break;
                case 'rotate':
                    GetRoomEngine().processRoomObjectOperation(avatarInfo.id, avatarInfo.category, RoomObjectOperationType.OBJECT_ROTATE_POSITIVE);
                    break;
                case 'pickup':
                    pickupRoomObject(
                        avatarInfo.id,
                        avatarInfo.category,
                        pickupMode === PICKUP_MODE_FULL ? RoomObjectOperationType.OBJECT_PICKUP : RoomObjectOperationType.OBJECT_EJECT
                    );
                    break;
                case 'use':
                    GetRoomEngine().useRoomObject(avatarInfo.id, avatarInfo.category);
                    break;
                case 'remove_background':
                    SendMessageComposer(new RoomRemoveBackgroundComposer());
                    break;
                case 'recolor':
                    // AIR InfoStandFurniView.as:480 RWFAM_RECOLOR -> InfoStandWidget.openRecolor (InfoStandWidget.as:133).
                    DispatchUiEvent(new RoomWidgetFurnitureRecolorEvent(RoomWidgetFurnitureRecolorEvent.OPEN, avatarInfo.id, avatarInfo.category));
                    break;
                case 'save_branding_configuration': {
                    const mapData = new Map<string, string>();

                    for (let i = 0; i < furniKeys.length; i++) mapData.set(furniKeys[i], furniValues[i] ?? '');

                    GetRoomEngine().modifyRoomObjectDataWithMap(avatarInfo.id, avatarInfo.category, RoomObjectOperationType.OBJECT_SAVE_STUFF_DATA, mapData);
                    break;
                }
                case 'save_custom_variables': {
                    const map = new Map();

                    for (let i = 0; i < customKeys.length; i++) {
                        const key = customKeys[i];
                        const value = customValues[i];

                        if (key && key.length && value && value.length) map.set(key, value);
                    }

                    SendMessageComposer(new SetObjectDataMessageComposer(avatarInfo.id, map));
                    break;
                }
            }
        },
        [avatarInfo, isTouch, onClose, pickupMode, customKeys, customValues, furniKeys, furniValues, pickupRoomObject]
    );

    if (!avatarInfo) return null;

    const showIds = canSeeFurniId;
    const showBuildtools = godMode && !avatarInfo.isWallItem && canMove;

    const actions: { key: string; label: ReactNode; icon?: string; onClick: () => void }[] = [];

    if (showInspectButton) actions.push({ key: 'inspect', label: 'Inspect', onClick: () => openInspectionForFurni(avatarInfo.id, avatarInfo.category) });

    if (hasWiredLabel && !avatarInfo.isWallItem && roomSettings.canModify) {
        actions.push({ key: 'label', label: localizeWithFallback('infostand.button.label_settings', 'Settings'), onClick: () => openWiredLabelSettings(avatarInfo.id) });
    }

    if (canMove) actions.push({ key: 'move', label: LocalizeText('infostand.button.move'), icon: moveIcon, onClick: () => processButtonAction('move') });

    if (canRotate) actions.push({ key: 'rotate', label: LocalizeText('infostand.button.rotate'), icon: rotateIcon, onClick: () => processButtonAction('rotate') });

    if (pickupMode !== PICKUP_MODE_NONE) {
        actions.push({
            key: 'pickup',
            label:
                isPlant && plantDead
                    ? LocalizeText('generic.delete')
                    : LocalizeText(pickupMode === PICKUP_MODE_EJECT ? 'infostand.button.eject' : 'infostand.button.pickup'),
            icon: pickupIcon,
            onClick: () => processButtonAction('pickup')
        });
    }

    if (canUse) actions.push({ key: 'use', label: LocalizeText('infostand.button.use'), onClick: () => processButtonAction('use') });

    // AIR InfoStandFurniView.as:673-678: Recolor follows Use.
    if (canRecolor) actions.push({ key: 'recolor', label: LocalizeText('infostand.button.recolor'), onClick: () => processButtonAction('recolor') });

    if (canRemoveBackground) {
        actions.push({
            key: 'remove_background',
            label: (
                <Flex alignItems="center" gap={1}>
                    <FaEraser className="fa-icon" />
                    {removeLandscapeLabel()}
                </Flex>
            ),
            onClick: () => processButtonAction('remove_background')
        });
    }

    if (hasBrandingOffsets) actions.push({ key: 'position', label: LocalizeText('image.position.editor.button'), onClick: () => setShowPositionEditor(true) });

    if (furniKeys.length > 0 && furniValues.length > 0 && furniKeys.length === furniValues.length) {
        actions.push({
            key: 'save_branding',
            label: localizeWithFallback('infostand.button.savebranding', 'Save changes'),
            onClick: () => processButtonAction('save_branding_configuration')
        });
    }

    if (customKeys.length > 0 && customValues.length > 0 && customKeys.length === customValues.length) {
        actions.push({ key: 'save_custom', label: LocalizeText('save'), onClick: () => processButtonAction('save_custom_variables') });
    }

    for (const item of pluginItems) actions.push({ key: item.id, label: item.label, onClick: item.onClick });

    const positionEditor = showPositionEditor && (
        <ImagePositionEditorView
            roomId={roomSession.roomId}
            objectId={avatarInfo.id}
            isWallItem={avatarInfo.isWallItem}
            initialX={getBrandingOffset('offsetX')}
            initialY={getBrandingOffset('offsetY')}
            initialZ={getBrandingOffset('offsetZ')}
            initialScale={getBrandingOffset('scale') || 100}
            initialAlpha={furniKeys.indexOf('alpha') >= 0 ? getBrandingOffset('alpha') : 100}
            onClose={() => setShowPositionEditor(false)}
            onSave={savePositionEditor}
        />
    );

    const preview = externalImagePhotoUrl ? (
        <div className="bg-white p-[3px] pb-[9px] rounded-[2px] border border-[#00000080] shadow-[1px_2px_3px_rgba(0,0,0,0.5)]">
            <img
                alt=""
                draggable={false}
                src={externalImagePhotoUrl}
                style={{ width: 64, height: 64, objectFit: 'contain', imageRendering: PIXEL_ART_RENDERING }}
            />
        </div>
    ) : (
        <LayoutRoomObjectImageView
            category={avatarInfo.category}
            objectId={avatarInfo.id}
            direction={getObjectImageDirection(roomSession.roomId, avatarInfo.id, avatarInfo.category)}
            roomId={roomSession.roomId}
            style={{
                width: 140,
                maxWidth: 140,
                maxHeight: 200,
                backgroundSize: 'auto',
                backgroundPosition: 'calc(50% - 0.5px) center',
                backgroundRepeat: 'no-repeat'
            }}
        />
    );

    const detailBlocks = (
        <>
            {(isJukeBox || isSongDisk) && (
                <div className="contents">
                    <div className="volt-furni-infostand__rule" />
                    {songId === -1 && (
                        <Text small wrap variant="white">
                            {LocalizeText('infostand.jukebox.text.not.playing')}
                        </Text>
                    )}
                    {!!songName.length && (
                        <div className="flex items-center gap-1">
                            <div className="icon disk-icon" />
                            <Text small wrap variant="white">
                                {songName}
                            </Text>
                        </div>
                    )}
                    {!!songCreator.length && (
                        <div className="flex items-center gap-1">
                            <div className="icon disk-creator" />
                            <Text small wrap variant="white">
                                {songCreator}
                            </Text>
                        </div>
                    )}
                </div>
            )}
            <div className="contents">
                {isCrackable && (
                    <>
                        <div className="volt-furni-infostand__rule" />
                        <div className="volt-furni-infostand__text">
                            {LocalizeText(
                                'infostand.crackable_furni.hits_remaining',
                                ['hits', 'target'],
                                [(crackableHits ?? 0).toString(), (crackableTarget ?? 0).toString()]
                            )}
                        </div>
                    </>
                )}
                {isPlant && (
                    <>
                        <div className="volt-furni-infostand__rule" />
                        {plantDead ? (
                            <Text small wrap variant="danger">
                                {LocalizeText('infostand.plant.dead')}
                            </Text>
                        ) : (
                            <div className="flex flex-col gap-1">
                                <Flex alignItems="center" gap={1} justifyContent="between">
                                    <Text small wrap variant="white">
                                        {LocalizeText('infostand.plant.rewater')}
                                    </Text>
                                    <Text small wrap variant={plantWaterSeconds > 0 ? 'white' : 'success'}>
                                        {plantWaterSeconds > 0
                                            ? formatPlantDuration(plantWaterSeconds)
                                            : LocalizeText('infostand.plant.ready')}
                                    </Text>
                                </Flex>
                                <Flex alignItems="center" gap={1} justifyContent="between">
                                    <Text small wrap variant="white">
                                        {LocalizeText('infostand.plant.dies')}
                                    </Text>
                                    <Text small wrap variant={plantDeathSeconds > 0 ? 'white' : 'danger'}>
                                        {plantDeathSeconds > 0
                                            ? formatPlantDuration(plantDeathSeconds)
                                            : LocalizeText('infostand.plant.needswater')}
                                    </Text>
                                </Flex>
                            </div>
                        )}
                    </>
                )}
                {avatarInfo.groupId > 0 && (
                    <>
                        <div className="volt-furni-infostand__rule" />
                        <div className="volt-furni-infostand__group" onClick={() => GetGroupInformation(avatarInfo.groupId)}>
                            <div className="volt-furni-infostand__group-badge">
                                {!!groupBadge && <LayoutBadgeImageView badgeCode={groupBadge} isGroup={true} />}
                            </div>
                            <span className="volt-furni-infostand__group-name">{groupName}</span>
                        </div>
                    </>
                )}
                {avatarInfo.purchaseOfferId > 0 && (
                    <div className="volt-furni-infostand__purchase">
                        <button type="button" className="volt-furni-infostand__shop" onClick={() => processButtonAction('buy_one')}>
                            <span className="volt-furni-infostand__shop-icon" />
                            <span className="volt-furni-infostand__shop-text">{LocalizeText('infostand.button.buy')}</span>
                        </button>
                    </div>
                )}
                {showIds && (
                    <>
                        <div className="volt-furni-infostand__rule" />
                        <div className="volt-furni-infostand__text">id: {avatarInfo.id}</div>
                    </>
                )}
                {furniKeys.length > 0 && (
                    <div className="volt-furni-infostand__branding">
                        {furniKeys.map((key, index) => (
                            <label key={index} className="volt-furni-infostand__branding-field">
                                <span className="volt-furni-infostand__branding-name">{key}</span>
                                <textarea
                                    className="volt-furni-infostand__branding-value"
                                    spellCheck={false}
                                    value={furniValues[index] ?? ''}
                                    onChange={(event) => onFurniSettingChange(index, event.target.value)}
                                    onKeyDown={(event) => {
                                        if (event.key === 'Enter') event.preventDefault();
                                    }}
                                />
                            </label>
                        ))}
                    </div>
                )}
                {showBuildtools && (
                    <>
                        <div className="volt-furni-infostand__rule" />
                        {showBuildtools && (
                            <div className="flex gap-1 w-full">
                                {showBuildtools && (
                                    <button
                                        className="flex-1 min-w-0 text-white text-xs bg-[#2a2a3a] hover:bg-[#3a3a4a] border border-[#ffffff33] rounded px-2 py-1 cursor-pointer transition-colors"
                                        onClick={() => setDropdownOpen(!dropdownOpen)}
                                    >
                                        {dropdownOpen
                                            ? localizeWithFallback('infostand.button.buildtools.close', 'Close Buildtools')
                                            : localizeWithFallback('infostand.button.buildtools.open', 'Open Buildtools')}
                                    </button>
                                )}
                            </div>
                        )}
                        {showBuildtools && (
                            <>
                                {dropdownOpen && (
                                    <div className="flex gap-[4px] w-full">
                                        <div className="flex-1 bg-[#3D5D63] rounded-[6px] border border-white p-[2px] flex flex-col gap-1">
                                            <Text small variant="white">
                                                {LocalizeText('group.edit.badge.position')}
                                            </Text>
                                            <div className="flex flex-col items-center gap-[2px]">
                                                <div className="flex gap-[0.6em]">
                                                    <div
                                                        className="bg-[#E55959] text-white w-[25px] h-[25px] border border-white cursor-pointer rounded-[3px] flex justify-center items-center transition-[filter] duration-300 hover:brightness-150 rotate-[225deg]"
                                                        onClick={() => sendUpdate(-1, 0, furniLocationZ ?? 0, 0)}
                                                    >
                                                        <GrFormNextLink size="1.7em" />
                                                    </div>
                                                    <div
                                                        className="bg-[#E55959] text-white w-[25px] h-[25px] border border-white cursor-pointer rounded-[3px] flex justify-center items-center transition-[filter] duration-300 hover:brightness-150 rotate-[315deg]"
                                                        onClick={() => sendUpdate(0, -1, furniLocationZ ?? 0, 0)}
                                                    >
                                                        <GrFormNextLink size="1.7em" />
                                                    </div>
                                                </div>
                                                <div className="flex gap-[0.6em]">
                                                    <div
                                                        className="bg-[#E55959] text-white w-[25px] h-[25px] border border-white cursor-pointer rounded-[3px] flex justify-center items-center transition-[filter] duration-300 hover:brightness-150 rotate-[135deg]"
                                                        onClick={() => sendUpdate(0, 1, furniLocationZ ?? 0, 0)}
                                                    >
                                                        <GrFormNextLink size="1.7em" />
                                                    </div>
                                                    <div
                                                        className="bg-[#E55959] text-white w-[25px] h-[25px] border border-white cursor-pointer rounded-[3px] flex justify-center items-center transition-[filter] duration-300 hover:brightness-150 rotate-[45deg]"
                                                        onClick={() => sendUpdate(1, 0, furniLocationZ ?? 0, 0)}
                                                    >
                                                        <GrFormNextLink size="1.7em" />
                                                    </div>
                                                </div>
                                            </div>
                                            <Text small variant="white">
                                                {LocalizeText('infostand.button.rotate')}
                                            </Text>
                                            <div className="flex justify-center gap-[0.6em]">
                                                <div
                                                    className="bg-[#D1A245] text-black w-[28px] h-[28px] border-2 border-[#eee] cursor-pointer rounded-full flex justify-center items-center transition-[filter] duration-300 hover:brightness-150"
                                                    onClick={() => sendUpdate(0, 0, furniLocationZ ?? 0, -1)}
                                                >
                                                    <GrRotateLeft size="1.4em" />
                                                </div>
                                                <div
                                                    className="bg-[#D1A245] text-black w-[28px] h-[28px] border-2 border-[#eee] cursor-pointer rounded-full flex justify-center items-center transition-[filter] duration-300 hover:brightness-150"
                                                    onClick={() => sendUpdate(0, 0, furniLocationZ ?? 0, 1)}
                                                >
                                                    <GrRotateRight size="1.4em" />
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex-1 bg-[#3D5D63] rounded-[6px] border border-white p-[2px] flex flex-col gap-1">
                                            <Text small variant="white">
                                                {LocalizeText('stack.magic.tile.height.label')}
                                            </Text>
                                            <input
                                                spellCheck={false}
                                                type="number"
                                                className="w-full text-xs bg-[#1a1a2a] text-white border border-[#ffffff44] rounded px-1 py-0.5"
                                                value={furniLocationZ !== null ? furniLocationZ.toString() : ''}
                                                onChange={handleHeightChange}
                                                onBlur={handleHeightBlur}
                                                min={0}
                                                max={40}
                                                step={0.1}
                                            />
                                            <div className="flex justify-center gap-1">
                                                <div className="flex flex-col items-center gap-[2px]">
                                                    <div
                                                        className="bg-[#247FD1] text-white w-[24px] h-[24px] border border-white cursor-pointer rounded-[3px] leading-none flex justify-center items-center transition-[filter] duration-300 hover:brightness-150"
                                                        onClick={() => adjustHeight(1)}
                                                    >
                                                        ↑
                                                    </div>
                                                    <Text small variant="white" align="center">
                                                        █
                                                    </Text>
                                                    <div
                                                        className="bg-[#44A750] text-white w-[24px] h-[24px] border border-white cursor-pointer rounded-[3px] leading-none flex justify-center items-center transition-[filter] duration-300 hover:brightness-150"
                                                        onClick={() => adjustHeight(-1)}
                                                    >
                                                        ↓
                                                    </div>
                                                </div>
                                                <div className="flex flex-col items-center gap-[2px]">
                                                    <div
                                                        className="bg-[#247FD1] text-white w-[24px] h-[24px] border border-white cursor-pointer rounded-[3px] leading-none flex justify-center items-center transition-[filter] duration-300 hover:brightness-150"
                                                        onClick={() => adjustHeight(0.1)}
                                                    >
                                                        ↑
                                                    </div>
                                                    <Text small variant="white" align="center">
                                                        ▄
                                                    </Text>
                                                    <div
                                                        className="bg-[#44A750] text-white w-[24px] h-[24px] border border-white cursor-pointer rounded-[3px] leading-none flex justify-center items-center transition-[filter] duration-300 hover:brightness-150"
                                                        onClick={() => adjustHeight(-0.1)}
                                                    >
                                                        ↓
                                                    </div>
                                                </div>
                                                <div className="flex flex-col items-center gap-[2px]">
                                                    <div
                                                        className="bg-[#247FD1] text-white w-[24px] h-[24px] border border-white cursor-pointer rounded-[3px] leading-none flex justify-center items-center transition-[filter] duration-300 hover:brightness-150"
                                                        onClick={() => adjustHeight(0.01)}
                                                    >
                                                        ↑
                                                    </div>
                                                    <Text small variant="white" align="center">
                                                        _
                                                    </Text>
                                                    <div
                                                        className="bg-[#44A750] text-white w-[24px] h-[24px] border border-white cursor-pointer rounded-[3px] leading-none flex justify-center items-center transition-[filter] duration-300 hover:brightness-150"
                                                        onClick={() => adjustHeight(-0.01)}
                                                    >
                                                        ↓
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </>
                        )}
                    </>
                )}
                {customKeys.length > 0 && (
                    <>
                        <div className="volt-furni-infostand__rule" />
                        <div className="flex flex-col gap-1">
                            {customKeys.map((key, index) => {
                                return (
                                    <div key={index} className="flex flex-col gap-[2px]">
                                        <Text small wrap variant="white">
                                            {key}
                                        </Text>
                                        <VoltInput
                                            inputSize="xs"
                                            type="text"
                                            className="text-black"
                                            style={{ color: '#000' }}
                                            value={customValues[index]}
                                            onChange={(event) => onCustomVariableChange(index, event.target.value)}
                                        />
                                    </div>
                                );
                            })}
                        </div>
                    </>
                )}
            </div>
        </>
    );

    if (isTouch) {
        const hasDetails =
            isJukeBox || isSongDisk || isCrackable || isPlant || avatarInfo.groupId > 0 || showIds || furniKeys.length > 0 || showBuildtools || customKeys.length > 0;
        const roomObject = GetRoomEngine().getRoomObject(GetRoomEngine().activeRoomId, avatarInfo.id, avatarInfo.category);
        // Credit furni open the AIR exchange dialog when used. CFC_ furni are non-redeemable.
        const canRedeem =
            !!roomObject &&
            IsOwnerOfFurniture(roomObject) &&
            !roomObject.type.toUpperCase().startsWith('CFC_') &&
            (roomObject.model.getValue<number>(RoomObjectVariable.FURNITURE_CREDIT_VALUE) || 0) > 0;
        const touchActions: typeof actions = [];

        if (canRedeem) {
            touchActions.push({
                key: 'redeem',
                label: localizeWithFallback('infostand.button.redeem', 'Redeem'),
                onClick: () => {
                    GetRoomEngine().useRoomObject(avatarInfo.id, avatarInfo.category);
                    onClose();
                }
            });
        }

        touchActions.push(...actions);

        if (avatarInfo.purchaseOfferId > 0) {
            touchActions.push({ key: 'buy_one', label: LocalizeText('infostand.button.buy'), icon: shopIcon, onClick: () => processButtonAction('buy_one') });
        }
        const ownerName = avatarInfo.isBuildersClub
            ? LocalizeText('builder.catalog.title')
            : avatarInfo.isTemporary
              ? LocalizeText('temp.catalog.title')
              : avatarInfo.ownerName;

        return (
            <>
                <TouchInfoSheetView key={`${avatarInfo.category}-${avatarInfo.id}`} className="volt-touch-infosheet--furni" title={avatarInfo.name} onClose={onClose}>
                    <div className="volt-touch-infosheet__summary">
                        <div className="volt-touch-infosheet__preview">{preview}</div>
                        <div className="volt-touch-infosheet__info">
                            <div className="volt-touch-infosheet__name">{avatarInfo.name}</div>
                            {!!avatarInfo.description && <div className="volt-touch-infosheet__description">{avatarInfo.description}</div>}
                            {!!ownerName && (
                                <div className="volt-touch-infosheet__meta">
                                    {showOwnerProfileIcon && <UserProfileIconView userId={avatarInfo.ownerId} />}
                                    <b>{ownerName}</b>
                                </div>
                            )}
                            {avatarInfo.stuffData.isUnique && (
                                <div className="volt-touch-infosheet__meta">
                                    <LayoutLimitedEditionCompactPlateView
                                        uniqueNumber={avatarInfo.stuffData.uniqueNumber}
                                        uniqueSeries={avatarInfo.stuffData.uniqueSeries}
                                    />
                                </div>
                            )}
                            {avatarInfo.stuffData.rarityLevel > -1 && (
                                <div className="volt-touch-infosheet__meta">
                                    <LayoutRarityLevelView level={avatarInfo.stuffData.rarityLevel} />
                                </div>
                            )}
                        </div>
                    </div>
                    {touchActions.length > 0 && (
                        <div className="volt-touch-infosheet__actions volt-touch-infosheet__actions--3">
                            {touchActions.map((action) => (
                                <TouchSheetButton key={action.key} icon={action.icon} onClick={action.onClick}>
                                    {action.label}
                                </TouchSheetButton>
                            ))}
                        </div>
                    )}
                    {hasDetails && <div className="volt-touch-infosheet__details">{detailBlocks}</div>}
                    <PluginInfoStandPartsView info={avatarInfo} />
                </TouchInfoSheetView>
                {positionEditor}
            </>
        );
    }

    return (
        <Column alignItems="end" className="volt-furni-infostand-stack">
            <Column
                className={
                    'volt-furni-infostand relative z-30 min-w-[190px] max-w-[190px] pointer-events-auto' +
                    (isCrackable ? ' volt-furni-infostand--crackable' : '') +
                    (avatarInfo.isTemporary ? ' volt-furni-infostand--temporary' : '') +
                    (avatarInfo.isBuildersClub ? ' volt-furni-infostand--builders-club' : '')
                }
            >
                <button type="button" className="volt-furni-infostand__close" data-volt-part="close" aria-label={localizeWithFallback('generic.close', 'Close')} onClick={onClose} />
                <div className="volt-furni-infostand__list">
                    <div className="volt-furni-infostand__name">{avatarInfo.name}</div>
                    <div className="volt-furni-infostand__rule" />
                    {!isBranded && (
                        <>
                            <div className="volt-furni-infostand__image">
                                {avatarInfo.stuffData.isUnique && (
                                    <div className="absolute top-[6px] inset-e-[2px]">
                                        <LayoutLimitedEditionCompactPlateView
                                            uniqueNumber={avatarInfo.stuffData.uniqueNumber}
                                            uniqueSeries={avatarInfo.stuffData.uniqueSeries}
                                        />
                                    </div>
                                )}
                                {avatarInfo.stuffData.rarityLevel > -1 && (
                                    <div className="absolute top-[6px] inset-e-[2px]">
                                        <LayoutRarityLevelView level={avatarInfo.stuffData.rarityLevel} />
                                    </div>
                                )}
                                {preview}
                            </div>
                            <div className="volt-furni-infostand__rule" />
                        </>
                    )}
                    {(avatarInfo.isTemporary || avatarInfo.isBuildersClub || avatarInfo.ownerId !== 0) && (
                        <div
                            className={`volt-furni-infostand__owner ${avatarInfo.isBuildersClub ? 'is-builders-club' : ''}`}
                            onClick={
                                avatarInfo.isBuildersClub
                                    ? () =>
                                          CreateLinkEvent(
                                              avatarInfo.purchaseOfferId >= 0 ? `catalog/warehouse/offerId/${avatarInfo.purchaseOfferId}` : 'catalog/warehouse'
                                          )
                                    : undefined
                            }
                        >
                            {showOwnerProfileIcon && <UserProfileIconView className="volt-furni-infostand__owner-icon" userId={avatarInfo.ownerId} />}
                            {(avatarInfo.isTemporary || avatarInfo.isBuildersClub) && (
                                <img
                                    alt=""
                                    className="volt-furni-infostand__temp-icon"
                                    draggable={false}
                                    src={GetConfigurationValue<string>('catalog.asset.icon.url').replace('%name%', avatarInfo.isBuildersClub ? '193' : '80')}
                                />
                            )}
                            <span className="volt-furni-infostand__owner-name">
                                {avatarInfo.isBuildersClub
                                    ? LocalizeText('builder.catalog.title')
                                    : avatarInfo.isTemporary
                                      ? LocalizeText('temp.catalog.title')
                                      : avatarInfo.ownerName}
                            </span>
                        </div>
                    )}
                    {detailBlocks}
                    <PluginInfoStandPartsView info={avatarInfo} />
                </div>
            </Column>
            <Flex className="volt-furni-infostand__actions" justifyContent="end">
                {actions.map((action) => (
                    <Button key={action.key} variant="dark" size={null} className="habbo-btn-black" onClick={action.onClick}>
                        {action.label}
                    </Button>
                ))}
            </Flex>
            {positionEditor}
        </Column>
    );
};
