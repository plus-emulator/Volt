import { FC, useEffect, useState } from 'react';
import { isSpeechIndicatorColor, LocalizeText, SPEECH_INDICATOR_COLORS, WiredFurniType } from '../../../../api';
import { useWired } from '../../../../hooks';
import { WiredAdvancedSourceRows } from '../WiredAdvancedSourceRows';
import { WiredColorPalette } from '../WiredColorPalette';
import { WiredSection } from '../WiredSection';
import { WiredUsageInfoSection, WiredUsageWarningSection } from '../WiredUsageSection';
import { WiredActionBaseView } from './WiredActionBaseView';

const KEYWORD_TRIGGER_CONTEXT = 12;

/** `wf_act_set_speech_visibility` (82): ints [colour id]. The box has no delay. */
export const WiredActionSetSpeechVisibilityView: FC<{}> = () => {
    const { trigger = null, setIntParams = null, setStringParam = null } = useWired();
    const [colorId, setColorId] = useState(0);
    const hasKeywordTrigger = !!trigger?.contexts?.find((entry) => entry.type === KEYWORD_TRIGGER_CONTEXT)?.hasKeywordTrigger;

    useEffect(() => {
        if (trigger) setColorId(isSpeechIndicatorColor(trigger.intData[0]) ? trigger.intData[0] : 0);
    }, [trigger]);

    const save = () => {
        setIntParams([colorId]);
        setStringParam('');
    };

    return (
        <WiredActionBaseView
            hasSpecialInput={true}
            nativeLayout={true}
            hideDelay={true}
            advancedAlwaysVisible={true}
            requiresFurni={WiredFurniType.STUFF_SELECTION_OPTION_NONE}
            save={save}
            footer={<WiredAdvancedSourceRows rows={[{ kind: 'users', slot: 0, title: 'wiredfurni.params.speech_visibility.audience' }]} />}
        >
            {!hasKeywordTrigger && <WiredUsageWarningSection text="wiredfurni.params.speech_visibility.warning" />}
            <WiredUsageInfoSection text="wiredfurni.params.speech_visibility.usage_info" />
            <WiredSection title={LocalizeText('wiredfurni.params.speech_visibility.indicator_color')}>
                <WiredColorPalette
                    colors={SPEECH_INDICATOR_COLORS}
                    value={SPEECH_INDICATOR_COLORS[colorId]}
                    onChange={(color) => setColorId(SPEECH_INDICATOR_COLORS.indexOf(color))}
                />
            </WiredSection>
        </WiredActionBaseView>
    );
};
