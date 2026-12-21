import { FC } from 'react';
import { WiredFurniType } from '../../../../api';
import { useWired } from '../../../../hooks';
import { useUserEffectSelection, WiredUserEffectSection } from '../actions/cinematic/WiredActionCinematicUserViews';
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

/** `wf_cnd_user_has_effect` (49) and its negative (52): ints [effectId or 0, useFxFurni]. */
export const WiredConditionUserHasEffectView: FC<{}> = () => {
    const { setIntParams = null, setStringParam = null } = useWired();
    const selection = useUserEffectSelection();

    const save = () => {
        setIntParams(selection.ints);
        setStringParam('');
    };

    return (
        <WiredConditionBaseView
            hasSpecialInput={true}
            nativeLayout={true}
            showSelection={false}
            requiresFurni={WiredFurniType.STUFF_SELECTION_OPTION_BY_ID}
            save={save}
            footer={
                <WiredAdvancedSourceRows
                    rows={[
                        { kind: 'furni', slot: 0, title: 'wiredfurni.params.user_effect.fx_furniture', disabled: !selection.useFxFurni, pickCount: true },
                        { kind: 'users', slot: 0 }
                    ]}
                />
            }
        >
            <WiredUserEffectSection effect={selection.effect} onChange={selection.setEffect} />
        </WiredConditionBaseView>
    );
};
