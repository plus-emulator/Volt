import { FC, useState } from 'react';
import { GetConfigurationValue } from '../../../../api';

interface OfferPictureProps {
    path: string;
    className?: string;
}

/** A picture from the image library. A hotel without the file shows nothing instead of a broken picture. */
export const OfferPicture: FC<OfferPictureProps> = ({ path, className }) => {
    const [missing, setMissing] = useState<string>(null);

    if (missing === path) return null;

    return <img alt="" className={className} src={GetConfigurationValue<string>('image.library.url', '') + path} onError={() => setMissing(path)} />;
};
