import { GetAssetManager, GetAvatarRenderManager, GetEventDispatcher, GetRoomEngine, GetSessionDataManager, IMessageDataWrapper, IObjectData, IRoomObject, ObjectDataFactory, RoomObjectBadgeAssetEvent, RoomObjectCategory, RoomObjectVariable } from '@volt/renderer';

/** The data of a furni as the emulator sends it to clients: `structure` is the format number, and the other fields belong to that format. */
export interface CameraFurniData
{
    structure: number;
    values?: (string | number | { key: string, value: string })[];
    state?: string;
    result?: number;
    scoreType?: number;
    clearType?: number;
    entries?: { score: number, users: string[] }[];
    hits?: number;
    target?: number;
}

export interface CameraBadgePart
{
    codeId: number;
    assetOne: string;
    assetTwo: string;
}

export interface CameraBadgeParts
{
    bases: CameraBadgePart[];
    symbols: CameraBadgePart[];
    colours: { id: number, colour: string }[];
}

/** The fields in the order of the furni packets, so the packet parser of each format reads them. */
function packetFields({ values, state, result, scoreType, clearType, entries, hits, target }: CameraFurniData): (string | number)[]
{
    if(values) return [ values.length, ...values.flatMap(value => (typeof value === 'object') ? [ value.key, value.value ] : [ value ]) ];

    if(entries) return [ state, scoreType, clearType, entries.length, ...entries.flatMap(({ score, users }) => [ score, users.length, ...users ]) ];

    return (result !== undefined) ? [ state, result ] : [ state, hits, target ];
}

export function readFurniData(data: CameraFurniData): IObjectData
{
    const objectData = ObjectDataFactory.getData(data.structure);

    if(!objectData) throw new Error(`Unknown furniture data ${ data.structure }`);

    const fields = packetFields(data);
    const next = () => fields.shift();

    objectData.parseWrapper({ readInt: next, readString: next } as unknown as IMessageDataWrapper);

    return objectData;
}

export function shareBadgeParts({ bases, symbols, colours }: CameraBadgeParts): void
{
    const names = (parts: CameraBadgePart[]) => new Map(parts.map(part => [ part.codeId, [ part.assetOne, part.assetTwo ] ]));

    GetSessionDataManager().setGroupBadgeParts(names(bases), names(symbols), new Map(colours.map(({ id, colour }) => [ id, colour ])));
}

export interface BadgeWatch
{
    settled: () => boolean;
    stop: () => void;
}

/** Badges without a picture. A photo does not wait for them again until they load. */
const missingBadges = new Set<string>();

/**
 * Loads the badges of the furni in this room. RoomEngine.init, which does this in the client, never runs here.
 * A badge that does not load within the budget, or before `latest`, stays empty, as a missing badge does in the client.
 */
export function watchBadges(roomId: number, budget: number, latest: number): BadgeWatch
{
    const wanted: { object: IRoomObject, badgeId: string }[] = [];
    let deadline = latest;

    const onLoadBadge = ({ object, badgeId, groupBadge }: RoomObjectBadgeAssetEvent) =>
    {
        if(!badgeId || (GetRoomEngine().getRoomObjectFloor(roomId, object.id) !== object)) return;

        const load = () => GetRoomEngine().loadRoomObjectBadgeImage(roomId, object.id, RoomObjectCategory.FLOOR, badgeId, groupBadge);

        wanted.push({ object, badgeId });
        deadline = Math.min(performance.now() + budget, latest);

        if(groupBadge) return load();

        GetAssetManager().downloadAsset(GetSessionDataManager().getBadgeUrl(badgeId)).catch(() => false).then(loaded =>
        {
            if(!loaded) return missingBadges.add(badgeId);

            missingBadges.delete(badgeId);
            load();
        });
    };

    GetEventDispatcher().addEventListener<RoomObjectBadgeAssetEvent>(RoomObjectBadgeAssetEvent.LOAD_BADGE, onLoadBadge);

    const isDrawn = (object: IRoomObject, badgeId: string) => !!(object.visualization as unknown as { asset?: { getAsset(name: string): unknown } })?.asset?.getAsset(badgeId);

    return {
        settled()
        {
            wanted.filter(({ object, badgeId }) => isDrawn(object, badgeId)).forEach(({ badgeId }) => missingBadges.delete(badgeId));

            const waiting = wanted.filter(({ object, badgeId }) => !missingBadges.has(badgeId) && !isDrawn(object, badgeId));

            if(waiting.length && (performance.now() < deadline)) return false;

            waiting.forEach(({ badgeId }) => missingBadges.add(badgeId));

            return true;
        },
        stop: () => GetEventDispatcher().removeEventListener(RoomObjectBadgeAssetEvent.LOAD_BADGE, onLoadBadge)
    };
}

/** The body under the clothes of a mannequin (FurnitureMannequinVisualization). */
const MANNEQUIN_BODY = 'hd-99999-99998';

/** Whether every mannequin in the room has its clothes. After the budget, or at `latest`, the photo goes on without them. */
export function watchMannequins(roomId: number, budget: number, latest: number): () => boolean
{
    const avatars = GetAvatarRenderManager();
    let deadline: number = null;

    return () =>
    {
        const ready = GetRoomEngine().getRoomObjects(roomId, RoomObjectCategory.FLOOR).every(object =>
        {
            const figure = object?.model?.getValue<string>(RoomObjectVariable.FURNITURE_MANNEQUIN_FIGURE);

            return !figure || avatars.isFigureContainerReady(avatars.createFigureContainer(`${ figure }.${ MANNEQUIN_BODY }`));
        });

        if(ready) return true;

        deadline ??= Math.min(performance.now() + budget, latest);

        return (performance.now() >= deadline);
    };
}
