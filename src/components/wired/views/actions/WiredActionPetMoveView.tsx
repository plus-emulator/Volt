import { FC, useEffect, useState } from 'react';
import { LocalizeText, WiredFurniType } from '../../../../api';
import { useWired } from '../../../../hooks';
import { useWiredUiTooltip } from '../../../wired-ui/views/WiredUiTooltip';
import { WiredAdvancedSourceRow, WiredAdvancedSourceRows } from '../WiredAdvancedSourceRows';
import { WiredSection } from '../WiredSection';
import { WiredTextInput } from '../WiredTextInput';
import { WiredActionBaseView } from './WiredActionBaseView';

/** The picks section is hidden, so the picked-furni row carries the pick count. */
const PET_MOVE_SOURCES: WiredAdvancedSourceRow[] = [
    { kind: 'furni', slot: 0, pickCount: true },
    { kind: 'users', slot: 0, title: 'wiredfurni.params.sources.users.title.pets' }
];

/** `wf_act_pet_move`: the pet name as the string, no ints. */
export const WiredActionPetMoveView: FC<{}> = () => {
    const { trigger = null, setStringParam = null, setIntParams = null } = useWired();
    const [petName, setPetName] = useState('');
    const tooltip = useWiredUiTooltip();

    useEffect(() => {
        if (trigger) setPetName(trigger.stringData || '');
    }, [trigger]);

    const save = () => {
        setStringParam(petName);
        setIntParams([]);
    };

    return (
        <WiredActionBaseView
            hasSpecialInput={true}
            nativeLayout={true}
            requiresFurni={WiredFurniType.STUFF_SELECTION_OPTION_BY_ID}
            showSelection={false}
            advancedAlwaysVisible={true}
            save={save}
            footer={<WiredAdvancedSourceRows rows={PET_MOVE_SOURCES} />}
        >
            <WiredSection title={LocalizeText('wiredfurni.params.pet.name')}>
                <div {...tooltip.bind(LocalizeText('wiredfurni.tooltip.pet.name'))}>
                    <WiredTextInput maxLength={32} value={petName} onChange={setPetName} />
                </div>
                {tooltip.view}
            </WiredSection>
        </WiredActionBaseView>
    );
};
