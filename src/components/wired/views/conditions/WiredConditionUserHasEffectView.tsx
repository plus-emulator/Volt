import { FC } from 'react';
import { WiredFurniType } from '../../../../api';
import { useWired } from '../../../../hooks';
import { WiredAdvancedSourceRows } from '../WiredAdvancedSourceRows';
import { useWiredUserEffect } from '../WiredUserEffectSection';
import { WiredConditionBaseView } from './WiredConditionBaseView';

/** `wf_cnd_user_has_effect` (49) and `wf_cnd_not_user_has_effect` (52). */
export const WiredConditionUserHasEffectView: FC<{}> = () => {
    const { setIntParams = null, setStringParam = null } = useWired();
    const { intParams, rows, section } = useWiredUserEffect();

    const save = () => {
        setIntParams(intParams);
        setStringParam('');
    };

    return (
        <WiredConditionBaseView
            hasSpecialInput={true}
            nativeLayout={true}
            showSelection={false}
            requiresFurni={WiredFurniType.STUFF_SELECTION_OPTION_BY_ID}
            save={save}
            footer={<WiredAdvancedSourceRows rows={rows} />}
        >
            {section}
        </WiredConditionBaseView>
    );
};
