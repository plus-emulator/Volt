import { FC } from 'react';
import { WiredFurniType } from '../../../../api';
import { useWired } from '../../../../hooks';
import { WiredUiSources } from '../common/WiredUiSources';
import { WiredTriggerBaseView } from './WiredTriggerBaseView';

/** `wf_trg_ui_closed`: no settings, only the picked Wired UI furni. */
export const WiredTriggerUiClosedView: FC<{}> = () => {
    const { setIntParams = null, setStringParam = null } = useWired();

    const save = () => {
        setIntParams([]);
        setStringParam('');
    };

    return (
        <WiredTriggerBaseView hasSpecialInput={true} nativeLayout={true} requiresFurni={WiredFurniType.STUFF_SELECTION_OPTION_BY_ID} showSelection={false}
            advancedAlwaysVisible={true} save={save} footer={<WiredUiSources />} />
    );
};
