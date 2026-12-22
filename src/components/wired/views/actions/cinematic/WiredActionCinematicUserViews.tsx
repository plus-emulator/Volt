import { FC } from 'react';
import { LocalizeText, WiredFurniType } from '../../../../../api';
import { useWired } from '../../../../../hooks';
import { WiredAdvancedSourceRows } from '../../WiredAdvancedSourceRows';
import { WiredCollapsibleSection } from '../../WiredCollapsibleSection';
import { WiredText } from '../../WiredText';
import { WiredActionBaseView } from '../WiredActionBaseView';

export const WiredUsageInfoSection: FC<{ text: string; collapsed?: boolean }> = ({ text, collapsed = false }) => (
    <WiredCollapsibleSection defaultExpanded={!collapsed} title={LocalizeText('wiredfurni.params.general_box_info')}>
        <WiredText soft wrap text={LocalizeText(text)} />
    </WiredCollapsibleSection>
);

/** `wf_act_user_walk_to_furni` (78): no ints. */
export const WiredActionUserWalkToFurniView: FC<{}> = () => {
    const { setIntParams = null, setStringParam = null } = useWired();

    const save = () => {
        setIntParams([]);
        setStringParam('');
    };

    return (
        <WiredActionBaseView
            hasSpecialInput={true}
            nativeLayout={true}
            advancedAlwaysVisible={true}
            showSelection={false}
            requiresFurni={WiredFurniType.STUFF_SELECTION_OPTION_BY_ID}
            save={save}
            footer={
                <WiredAdvancedSourceRows
                    rows={[
                        { kind: 'furni', slot: 0, title: 'wiredfurni.params.sources.furni.title.mv.1', pickCount: true },
                        { kind: 'users', slot: 0, title: 'wiredfurni.params.sources.furni.title.mv_user2' }
                    ]}
                />
            }
        >
            <WiredUsageInfoSection text="wiredfurni.params.user_walk_to_furni.usage_info" />
        </WiredActionBaseView>
    );
};
