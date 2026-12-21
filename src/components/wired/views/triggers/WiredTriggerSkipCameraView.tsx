import { FC } from 'react';
import { WiredFurniType } from '../../../../api';
import { WiredTriggerBaseView } from './WiredTriggerBaseView';

/** `wf_trg_cine_skip_camera`: fires when a user presses Skip on the Wired camera; no settings. */
export const WiredTriggerSkipCameraView: FC<{}> = () => (
    <WiredTriggerBaseView hasSpecialInput={false} nativeLayout={true} requiresFurni={WiredFurniType.STUFF_SELECTION_OPTION_NONE} save={null} />
);
