import { FC, InputHTMLAttributes } from 'react';
import { NativeText } from '../../../common/native-text/NativeText';
import { usePictureText } from '../../../common/native-text/usePictureText';

const SOFT_TEXT_COLOR = 0x666666;
const SURFACE = 0xe9e9e1;

export const WiredUiSoftText: FC<{ text: string; width: number }> = ({ text, width }) => (
    <NativeText nativeResolution transparent background={SURFACE} className="volt-wui-soft-text" maxWidth={width} overrides={{ color: SOFT_TEXT_COLOR }} text={text} textStyle="u_regular" />
);

export const WiredUiSectionTitle: FC<{ text: string }> = ({ text }) => <NativeText nativeResolution transparent background={SURFACE} text={text} textStyle="u_bold" />;

const PLACEHOLDER_COLOR = 0x808080;

/** A text input whose value is drawn like the AIR field; the browser draws the text while the input has the focus. */
export const WiredUiTextInput: FC<InputHTMLAttributes<HTMLInputElement> & { value: string }> = ({ className = '', value, placeholder, ...input }) => {
    if (!usePictureText()) return <input {...input} className={`volt-wui-text-input ${className}`} placeholder={placeholder} type="text" value={value} />;

    return (
        <span className={`volt-wui-text-input is-drawn ${className}`}>
            <input {...input} placeholder={placeholder} type="text" value={value} />
            <NativeText
                ariaHidden
                nativeResolution
                transparent
                background={0xffffff}
                className="volt-wui-text-input-value"
                overrides={{ color: value ? 0 : PLACEHOLDER_COLOR }}
                text={value || placeholder || ''}
                textStyle="u_regular"
            />
        </span>
    );
};
