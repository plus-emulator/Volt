import { FC, useEffect, useMemo, useState } from 'react';
import { GetConfigurationValue, GetRoomThumbnailRevision, SubscribeRoomThumbnail } from '../../api';
import { Base, BaseProps } from '../Base';

export interface LayoutRoomThumbnailViewProps extends BaseProps<HTMLDivElement> {
    roomId?: number;
    customUrl?: string;
}

export const LayoutRoomThumbnailView: FC<LayoutRoomThumbnailViewProps> = (props) => {
    const { roomId = -1, customUrl = null, shrink = true, overflow = 'hidden', classNames = [], children = null, ...rest } = props;
    const [failedUrls, setFailedUrls] = useState<string[]>([]);
    const [revision, setRevision] = useState(() => GetRoomThumbnailRevision(roomId));

    const getClassNames = useMemo(() => {
        const newClassNames: string[] = [
            'relative w-[110px] h-[110px] bg-[url("@/assets/images/navigator/air/default-room.png")] bg-no-repeat bg-center',
            'border! border-[solid]! border-[#111]!'
        ];

        if (classNames.length) newClassNames.push(...classNames);

        return newClassNames;
    }, [classNames]);

    // A public room picture that fails to load falls back to the room's camera thumbnail.
    const imageUrls = useMemo(() => {
        const urls: string[] = [];

        if (!revision && customUrl && customUrl.length) urls.push(GetConfigurationValue<string>('image.library.url') + customUrl);

        const thumbnailTemplate = GetConfigurationValue<string>('thumbnails.url');

        if (thumbnailTemplate) {
            let thumbnailUrl = thumbnailTemplate.replace('%thumbnail%', roomId.toString());

            if (revision) thumbnailUrl += `${thumbnailUrl.includes('?') ? '&' : '?'}v=${revision}`;

            urls.push(thumbnailUrl);
        }

        return urls;
    }, [customUrl, revision, roomId]);

    useEffect(() => {
        setRevision(GetRoomThumbnailRevision(roomId));

        return SubscribeRoomThumbnail(roomId, setRevision);
    }, [roomId]);

    const imageUrl = imageUrls.find((url) => !failedUrls.includes(url));

    return (
        <Base classNames={getClassNames} overflow={overflow} shrink={shrink} {...rest}>
            {imageUrl && (
                <img
                    key={imageUrl}
                    alt=""
                    className="block h-full w-full object-cover"
                    src={imageUrl}
                    onError={() => setFailedUrls((urls) => [...urls, imageUrl])}
                />
            )}
            {children}
        </Base>
    );
};
