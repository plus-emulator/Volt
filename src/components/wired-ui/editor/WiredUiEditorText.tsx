import { FC } from 'react';
import { NativeText } from '../../../common/native-text/NativeText';

const SOFT_TEXT_COLOR = 0x666666;
const SURFACE = 0xe9e9e1;

export const WiredUiSoftText: FC<{ text: string; width: number }> = ({ text, width }) => (
    <NativeText nativeResolution transparent background={SURFACE} maxWidth={width} overrides={{ color: SOFT_TEXT_COLOR }} text={text} textStyle="u_regular" />
);

export const WiredUiSectionTitle: FC<{ text: string }> = ({ text }) => <NativeText nativeResolution transparent background={SURFACE} text={text} textStyle="u_bold" />;
