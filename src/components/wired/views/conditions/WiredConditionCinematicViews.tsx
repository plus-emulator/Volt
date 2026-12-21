import { FC } from 'react';
import { WiredFurniType } from '../../../../api';
import { useWired } from '../../../../hooks';
import { WiredAdvancedSourceRows } from '../WiredAdvancedSourceRows';
import { WiredConditionBaseView } from './WiredConditionBaseView';

/** `wf_cnd_camera_controlled` (48) and its negative (51): no settings. */
export const WiredConditionCameraControlledView: FC<{}> = () => {
    const { setIntParams = null, setStringParam = null } = useWired();

    const save = () => {
        setIntParams([]);
        setStringParam('');
    };

    return (
        <WiredConditionBaseView
            hasSpecialInput={true}
            nativeLayout={true}
            advancedAlwaysVisible={true}
            requiresFurni={WiredFurniType.STUFF_SELECTION_OPTION_NONE}
            save={save}
            footer={<WiredAdvancedSourceRows rows={[{ kind: 'users', slot: 0 }]} />}
        />
    );
};
