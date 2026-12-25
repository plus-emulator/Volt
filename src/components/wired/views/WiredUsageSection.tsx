import { FC } from 'react';
import { LocalizeText } from '../../../api';
import { WiredCollapsibleSection } from './WiredCollapsibleSection';
import { WiredText } from './WiredText';

const WARNING_TEXT_COLOR = 0xed3033;

export const WiredUsageInfoSection: FC<{ text: string; collapsed?: boolean }> = ({ text, collapsed = false }) => (
    <WiredCollapsibleSection defaultExpanded={!collapsed} title={LocalizeText('wiredfurni.params.general_box_info')}>
        <WiredText soft wrap text={LocalizeText(text)} />
    </WiredCollapsibleSection>
);

/** The "Usage warning" section of a box: open, with red text. */
export const WiredUsageWarningSection: FC<{ text: string }> = ({ text }) => (
    <WiredCollapsibleSection defaultExpanded title={LocalizeText('wiredfurni.params.general_box_warning')}>
        <WiredText wrap color={WARNING_TEXT_COLOR} text={LocalizeText(text)} />
    </WiredCollapsibleSection>
);
