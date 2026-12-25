import { FC } from 'react';
import { WiredFurniType } from '../../../../api';
import { useWired } from '../../../../hooks';
import { WiredAdvancedSourceRows } from '../WiredAdvancedSourceRows';
import { useWiredUserEffect } from '../WiredUserEffectSection';
import { WiredUsageInfoSection } from '../WiredUsageSection';
import { WiredActionBaseView } from './WiredActionBaseView';

/** `wf_act_give_user_effect` (83). */
export const WiredActionGiveUserEffectView: FC<{}> = () => {
    const { setIntParams = null, setStringParam = null } = useWired();
    const { intParams, rows, section } = useWiredUserEffect();

    const save = () => {
        setIntParams(intParams);
        setStringParam('');
    };

    return (
        <WiredActionBaseView
            hasSpecialInput={true}
            nativeLayout={true}
            showSelection={false}
            requiresFurni={WiredFurniType.STUFF_SELECTION_OPTION_BY_ID}
            save={save}
            footer={<WiredAdvancedSourceRows rows={rows} />}
        >
            <WiredUsageInfoSection text="wiredfurni.params.user_effect.usage_info" />
            {section}
        </WiredActionBaseView>
    );
};
