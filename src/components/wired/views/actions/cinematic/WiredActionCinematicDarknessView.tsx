import { FC, useEffect, useState } from 'react';
import { LocalizeText, WiredFurniType } from '../../../../../api';
import { useWired } from '../../../../../hooks';
import { WiredAdvancedSourceRows } from '../../WiredAdvancedSourceRows';
import { WiredDropdown } from '../../WiredDropdown';
import { WiredSection } from '../../WiredSection';
import { WiredActionBaseView } from '../WiredActionBaseView';
import {
    CINEMATIC_VIEWERS,
    clampInt,
    isWiredOperandValid,
    readCinematicInts,
    readWiredOperand,
    WiredCinematicTargetSection,
    WiredDisabledFence,
    WiredOperand,
    WiredOperandSection,
    wiredOperandInts,
    wiredOperandVariable
} from './WiredCinematicParts';

const l = (key: string) => LocalizeText(`wiredfurni.params.darkness.${key}`);

const options = (key: string, ids: number[]) => ids.map((id) => ({ id, label: l(`${key}.${id}`) }));

const ACTION_OFF = 1;
const DEFAULTS = [0, 0, 90, -20, 0, 6, -20, 3, 2, 0, 1];

/**
 * `wf_act_cine_darkness` (79): ints [action, darkness option/number/target, radius option/number/target, shape, edge, transition, targetIsUser],
 * variables [darkness, radius]. Merged 0 and 1 hold the two variables, merged 2 is the spotlight target.
 */
export const WiredActionCinematicDarknessView: FC<{}> = () => {
    const { trigger = null, setIntParams = null, setStringParam = null, setVariableIds = null } = useWired();
    const [action, setAction] = useState(0);
    const [darkness, setDarkness] = useState<WiredOperand>(() => readWiredOperand(DEFAULTS, 1, undefined, 0, 100));
    const [radius, setRadius] = useState<WiredOperand>(() => readWiredOperand(DEFAULTS, 4, undefined, 1, 25));
    const [shape, setShape] = useState(DEFAULTS[7]);
    const [edge, setEdge] = useState(DEFAULTS[8]);
    const [transition, setTransition] = useState(DEFAULTS[9]);
    const [targetIsUser, setTargetIsUser] = useState(true);
    const off = action === ACTION_OFF;

    useEffect(() => {
        if (!trigger) return;

        const data = readCinematicInts(trigger.intData, DEFAULTS);

        setAction(data[0] === ACTION_OFF ? ACTION_OFF : 0);
        setDarkness(readWiredOperand(data, 1, trigger.variableIds?.[0], 0, 100));
        setRadius(readWiredOperand(data, 4, trigger.variableIds?.[1], 1, 25));
        setShape(clampInt(data[7], 0, 3, 0));
        setEdge(clampInt(data[8], 0, 2, 0));
        setTransition(clampInt(data[9], 0, 1, 0));
        setTargetIsUser(data[10] !== 0);
    }, [trigger]);

    const validate = () => off || (isWiredOperandValid(darkness, 0, 100) && isWiredOperandValid(radius, 1, 25));

    const save = () => {
        setIntParams([action, ...wiredOperandInts(darkness), ...wiredOperandInts(radius), shape, edge, transition, targetIsUser ? 1 : 0]);
        setVariableIds([wiredOperandVariable(darkness), wiredOperandVariable(radius)]);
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
            validate={validate}
            footer={
                <>
                    <WiredAdvancedSourceRows rows={[CINEMATIC_VIEWERS]} />
                    <WiredCinematicTargetSection
                        title="wiredfurni.params.darkness.target"
                        targetIsUser={targetIsUser}
                        onTargetChange={setTargetIsUser}
                        furniSlot={2}
                        userSlot={3}
                        disabled={off}
                    />
                </>
            }
        >
            <WiredSection title={l('action')}>
                <WiredDropdown value={action} onChange={setAction} caption={l('action')} options={options('action', [0, 1])} />
            </WiredSection>
            <WiredDisabledFence disabled={off}>
                <WiredSection title={l('light')}>
                    <WiredSection title={l('amount')} splitter={false}>
                        <WiredOperandSection
                            title={l('amount')}
                            recentScope="cinematic-darkness"
                            operand={darkness}
                            min={0}
                            max={100}
                            furniSlot={0}
                            userSlot={1}
                            disabled={off}
                            onChange={setDarkness}
                        />
                    </WiredSection>
                    <WiredSection title={l('radius')} splitter={false}>
                        <WiredOperandSection
                            title={l('radius')}
                            recentScope="cinematic-darkness"
                            operand={radius}
                            min={1}
                            max={25}
                            furniSlot={1}
                            userSlot={2}
                            disabled={off}
                            onChange={setRadius}
                        />
                    </WiredSection>
                </WiredSection>
                <WiredSection title={l('shape')}>
                    <WiredDropdown value={shape} onChange={setShape} caption={l('shape')} options={options('shape', [0, 1, 2, 3])} />
                </WiredSection>
                <WiredSection title={l('edge')}>
                    <WiredDropdown value={edge} onChange={setEdge} caption={l('edge')} options={options('edge', [0, 1, 2])} />
                </WiredSection>
            </WiredDisabledFence>
            <WiredSection title={l('transition')}>
                <WiredDropdown value={transition} onChange={setTransition} caption={l('transition')} options={options('transition', [0, 1])} />
            </WiredSection>
        </WiredActionBaseView>
    );
};
