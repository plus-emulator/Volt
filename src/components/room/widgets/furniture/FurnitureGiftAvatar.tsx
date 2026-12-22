import { AvatarScaleType, AvatarSetType, GetAvatarRenderManager, IAvatarImage } from '@volt/renderer';
import { FC, useEffect, useRef, useState } from 'react';
import staffStarImage from '../../../../assets/images/room-widgets/present-widget/giftcard-icon-bgstar.png';
import staffIconImage from '../../../../assets/images/room-widgets/present-widget/giftcard-staff-icon.png';
import { dataUrlToBlob } from '../../../../common/layout/avatarImageCrop';

// PresentFurniWidget.updateAvatarImageContainer: the sender's cropped head (AvatarImage.getCroppedImage("head")) or the incognito bitmap is placed in the
// avatar_image_container (60x140 on the card, 45x45 beside the return gift button) at x = width / 2 - bitmapWidth / 2 and
// y = height / 2 - bitmapHeight / 2 (height / 1.5 for a trusted sender), stored as whole pixels.
const CARD_BOX = { width: 60, height: 140 };
const FOOTER_BOX = { width: 45, height: 45 };

interface Placed {
    key: string;
    url: string;
    width: number;
    height: number;
}

const loadImage = (url: string): Promise<HTMLImageElement> =>
    new Promise((resolve, reject) => {
        const image = new Image();

        image.onload = () => resolve(image);
        image.onerror = () => reject(new Error('gift avatar failed to load'));
        image.src = url;
    });

// staff_image stands above the head; the box of the empty avatar_image (48 high) centres it without a sender.
const STAFF_IMAGE_TOP = 20;
const STAFF_IMAGE_ALONE_TOP = 46;

const place = (key: string, url: string, image: HTMLImageElement): Placed => ({
    key,
    url,
    width: image.naturalWidth,
    height: image.naturalHeight
});

/** The sender's head (figure) or a fixed bitmap (imageUrl, the incognito sender) in the gift card's avatar box, with the staff star for a trusted sender. */
export const FurnitureGiftAvatar: FC<{ figure?: string; imageUrl?: string; isTrustedSender?: boolean; isInFooter?: boolean; onClick?: () => void }> = ({
    figure = null,
    imageUrl = null,
    isTrustedSender = false,
    isInFooter = false,
    onClick = undefined
}) => {
    const [placed, setPlaced] = useState<Placed>(null);
    const objectUrlRef = useRef<string>(null);
    const box = isInFooter ? FOOTER_BOX : CARD_BOX;
    const key = figure ? `figure:${figure}` : `image:${imageUrl}`;

    useEffect(() => {
        let isDisposed = false;
        let latestRender = 0;

        if (!figure) {
            if (!imageUrl) return;

            loadImage(imageUrl)
                .then((image) => {
                    if (!isDisposed) setPlaced(place(key, imageUrl, image));
                })
                .catch(() => {
                    if (!isDisposed) setPlaced(null);
                });

            return () => {
                isDisposed = true;
            };
        }

        const render = async (currentFigure: string) => {
            if (isDisposed) return;

            const renderId = ++latestRender;
            // The newest render failed: do not keep showing an older image of the same figure.
            const fail = () => {
                if (!isDisposed && renderId === latestRender) setPlaced(null);
            };
            let image: IAvatarImage = null;
            let isReleased = false;
            const release = () => {
                if (isReleased || !image) return;

                isReleased = true;
                image.dispose();
            };

            try {
                image = GetAvatarRenderManager().createAvatarImage(currentFigure, AvatarScaleType.LARGE, '', {
                    resetFigure: (nextFigure: string) => render(nextFigure),
                    dispose: null,
                    disposed: false
                });

                if (!image) return fail();

                image.setDirection(AvatarSetType.HEAD, 2);

                const url = image.processAsCroppedImageUrl(AvatarSetType.HEAD);

                release();

                if (!url) return fail();

                const loaded = await loadImage(url);
                const blob = dataUrlToBlob(url);

                if (isDisposed || renderId !== latestRender) return;

                if (!blob) return fail();

                if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);

                objectUrlRef.current = URL.createObjectURL(blob);
                setPlaced(place(key, objectUrlRef.current, loaded));
            } catch {
                fail();
            } finally {
                release();
            }
        };

        void render(figure);

        return () => {
            isDisposed = true;
        };
    }, [figure, imageUrl, key]);

    useEffect(
        () => () => {
            if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);

            objectUrlRef.current = null;
        },
        []
    );

    return (
        <div className="fnd-gift-avatar" onClick={onClick}>
            {isTrustedSender && !isInFooter && (
                <div className="fnd-gift-staff" style={{ top: figure ? STAFF_IMAGE_TOP : STAFF_IMAGE_ALONE_TOP }}>
                    <img alt="" draggable={false} src={staffStarImage} />
                    <img alt="" className="fnd-gift-staff-icon" draggable={false} src={staffIconImage} />
                </div>
            )}
            {placed?.key === key && (figure || !isTrustedSender) && (
                <img
                    alt=""
                    draggable={false}
                    src={placed.url}
                    style={{
                        left: Math.trunc(box.width / 2 - placed.width / 2),
                        top: Math.trunc(box.height / (isTrustedSender ? 1.5 : 2) - placed.height / 2)
                    }}
                />
            )}
        </div>
    );
};
