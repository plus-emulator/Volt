import { FC, useState } from 'react';
import { LocalizeText } from '../../api';
import { NativeConfirmView } from '../notification-center/views/native/NativeConfirmView';
import { getNewFeatureString } from './newFeatureStore';

const MAX_IMAGE_WIDTH = 96;
const MAX_IMAGE_HEIGHT = 72;

/** The claim dialog of a new-feature bar (ClaimProductDialog.as): the confirm window with an optional picture left of the text. */
export const NewFeatureClaimView: FC<{ claimId: string; activation: number; onClaim: () => void; onCancel: () => void }> = ({ claimId, activation, onClaim, onCancel }) =>
{
    const [imageSize, setImageSize] = useState<{ width: number; height: number }>(null);
    const imageUrl = getNewFeatureString(`claim_product.${ claimId }.image`);

    const onImageLoad = ({ naturalWidth, naturalHeight }: HTMLImageElement) =>
    {
        const scale = Math.min(1, MAX_IMAGE_WIDTH / naturalWidth, MAX_IMAGE_HEIGHT / naturalHeight);

        setImageSize({ width: Math.max(1, Math.round(naturalWidth * scale)), height: Math.max(1, Math.round(naturalHeight * scale)) });
    };

    return (
        <NativeConfirmView
            activation={activation}
            cancelText={LocalizeText('generic.cancel')}
            confirmText={LocalizeText('special_items.claim')}
            image={imageUrl ? { url: imageUrl, size: imageSize, onLoad: onImageLoad } : null}
            message={LocalizeText(`claim_product.${ claimId }.desc`)}
            title={LocalizeText(`claim_product.${ claimId }.title`)}
            onCancel={onCancel}
            onConfirm={onClaim}
        />
    );
};
