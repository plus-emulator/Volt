import { FC } from 'react';
import { NativeText } from '../../../common/native-text/NativeText';
import { usePictureText } from '../../../common/native-text/usePictureText';
import { useWiredNative } from './WiredNativeContext';
import { useWiredPalette } from './WiredPaletteContext';

/** The value of the input before it, drawn like the AIR field; the browser draws the text while the input has the focus. */
export const WiredFieldText: FC<{ text: string }> = ({ text }) =>
{
    const drawsText = usePictureText();
    const palette = useWiredPalette();

    if (!useWiredNative() || !drawsText || !text) return null;

    return <NativeText ariaHidden background={palette?.field ?? 0xffffff} className="volt-wired__field-text" overrides={{ color: palette?.ink ?? 0x4a4a4a, etchingColor: undefined, etchingPosition: undefined }} text={text} textStyle="il_regular" transparent />;
};
