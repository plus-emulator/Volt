import { FC } from 'react';
import { IsTouchLayout, useVoltLayout } from '../../../api/touch';
import { NativeText } from '../../../common/native-text/NativeText';
import { useWiredNative } from './WiredNativeContext';

/** The value of the input before it, drawn like the AIR field; the browser draws the text while the input has the focus. */
export const WiredFieldText: FC<{ text: string }> = ({ text }) =>
{
    const isTouch = IsTouchLayout(useVoltLayout());

    if (!useWiredNative() || isTouch || !text) return null;

    return <NativeText ariaHidden background={0xffffff} className="volt-wired__field-text" overrides={{ color: 0x4a4a4a, etchingColor: undefined, etchingPosition: undefined }} text={text} textStyle="il_regular" transparent />;
};
