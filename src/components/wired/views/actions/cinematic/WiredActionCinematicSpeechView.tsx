import { FC, useEffect, useMemo, useState } from 'react';
import { LocalizeText, tokenOfVariableSlot, variableSlotOf, WiredFurniType } from '../../../../../api';
import { useWired, useWiredNativeVariables } from '../../../../../hooks';
import { getWiredTextPlaceholderNames, WiredMessageEditor } from '../../common/WiredMessageEditor';
import { WiredCollapsibleSection } from '../../WiredCollapsibleSection';
import { WiredDropdown } from '../../WiredDropdown';
import { WiredNumberInput } from '../../WiredNumberInput';
import { WiredCheckboxGroup, WiredCheckboxOption } from '../../WiredOptions';
import { WiredSection } from '../../WiredSection';
import { WiredMergedSourceSection } from '../../WiredSourcesSelector';
import { WiredText } from '../../WiredText';
import { WiredVariablePicker } from '../../WiredVariablePicker';
import { buildWiredVariablePickerEntries, createFallbackVariableEntry, flattenWiredVariablePickerEntries } from '../../WiredVariablePickerData';
import { WiredActionBaseView } from '../WiredActionBaseView';
import { localizeWiredVariableOperation, WIRED_VARIABLE_OPERATIONS, WIRED_VARIABLE_UNARY_OPERATIONS } from '../WiredVariableOperations';
import {
    clampInt,
    isWiredOperandValid,
    readCinematicInts,
    readWiredOperand,
    useWiredSourceSlots,
    WiredCinematicTargetSection,
    WiredOperand,
    WiredOperandSection,
    wiredOperandInts,
    wiredOperandVariable
} from './WiredCinematicParts';

const MESSAGE_MAX_LENGTH = 400;
const MESSAGE_MAX_LINES = 8;
const PREVIEW_STYLE = 211;
const INT_MIN = -2147483648;
const INT_MAX = 2147483647;
const COMPLETION_REASONS = ['next', 'timeout', 'replaced', 'wired', 'speaker_left'];
const DEFAULTS = [1, 0, 3000, 1, 1, 1000, 1, 0, 1, 1, 0, 3];

const l = (key: string) => LocalizeText(`wiredfurni.params.${key}`);

const CheckedNumber: FC<{
    label: string;
    checked: boolean;
    value: number;
    min: number;
    max: number;
    onChecked: (checked: boolean) => void;
    onValue: (value: number) => void;
}> = ({ label, checked, value, min, max, onChecked, onValue }) => (
    // CheckboxOptionParam.extra1: the label keeps one line, and the field after it is greyed until the box is ticked.
    <div className="volt-wired__option-inline">
        <WiredCheckboxOption label={label} checked={checked} last={true} wrap={false} onChange={onChecked} />
        <fieldset disabled={!checked} inert={!checked} style={{ minWidth: 0, border: 0, padding: 0, margin: 0, opacity: checked ? undefined : 0.5 }}>
            <WiredNumberInput ariaLabel={label} width={65} value={value} min={min} max={max} onChange={onValue} />
        </fieldset>
    </div>
);

/**
 * `wf_act_cine_speech` (80): ints [speakerIsUser, timeoutOn, timeoutMs, reveal, nextOn, nextDelayMs, operator, operand option/number/target, side, reasonMask],
 * the message as the string, variables [userVariable, operandVariable].
 */
export const WiredActionCinematicSpeechView: FC<{}> = () => {
    const { trigger = null, setIntParams = null, setStringParam = null, setVariableIds = null } = useWired();
    const { userVariableDefinitions = [] } = useWiredNativeVariables();
    const slots = useWiredSourceSlots();
    const [speakerIsUser, setSpeakerIsUser] = useState(true);
    const [message, setMessage] = useState('');
    const [timeoutOn, setTimeoutOn] = useState(false);
    const [timeoutMs, setTimeoutMs] = useState(DEFAULTS[2]);
    const [reveal, setReveal] = useState(true);
    const [nextOn, setNextOn] = useState(true);
    const [nextDelayMs, setNextDelayMs] = useState(DEFAULTS[5]);
    const [side, setSide] = useState(0);
    const [variable, setVariable] = useState('');
    const [operator, setOperator] = useState(DEFAULTS[6]);
    const [operand, setOperand] = useState<WiredOperand>(() => readWiredOperand(DEFAULTS, 7, undefined, INT_MIN, INT_MAX));
    const [reasonMask, setReasonMask] = useState(DEFAULTS[11]);
    const [operandValid, setOperandValid] = useState(true);
    const needsOperand = !WIRED_VARIABLE_UNARY_OPERATIONS.includes(operator);

    const variableEntries = useMemo(() => {
        const entries = buildWiredVariablePickerEntries('user', 'change-destination', userVariableDefinitions);

        if (!variable || flattenWiredVariablePickerEntries(entries).some((entry) => entry.token === variable)) return entries;

        const fallback = createFallbackVariableEntry('user', variable);

        return fallback ? [fallback, ...entries] : entries;
    }, [userVariableDefinitions, variable]);

    useEffect(() => {
        if (!trigger) return;

        const data = readCinematicInts(trigger.intData, DEFAULTS);
        const loadedOperand = readWiredOperand(data, 7, trigger.variableIds?.[1], INT_MIN, INT_MAX);

        setSpeakerIsUser(data[0] !== 0);
        setMessage(trigger.stringData ?? '');
        setTimeoutOn(data[1] !== 0);
        setTimeoutMs(clampInt(data[2], 1000, 60000, 4000));
        setReveal(data[3] !== 0);
        setNextOn(data[4] !== 0);
        setNextDelayMs(clampInt(data[5], 0, 60000, 1000));
        setOperator(WIRED_VARIABLE_OPERATIONS.includes(data[6]) ? data[6] : WIRED_VARIABLE_OPERATIONS[0]);
        setOperand({ ...loadedOperand, token: tokenOfVariableSlot(trigger.variableIds?.[1]) });
        setSide(data[10] === 1 ? 1 : 0);
        setReasonMask(data[11] & 31);
        setVariable(tokenOfVariableSlot(trigger.variableIds?.[0]));
        setOperandValid(true);
    }, [trigger]);

    const validate = () => {
        const lines = message.split(/\r\n|\r|\n/).length;

        return (
            message.length <= MESSAGE_MAX_LENGTH &&
            lines <= MESSAGE_MAX_LINES &&
            (!variable || !needsOperand || (operandValid && isWiredOperandValid(operand, INT_MIN, INT_MAX)))
        );
    };

    const save = () => {
        setStringParam(message);
        setIntParams([
            speakerIsUser ? 1 : 0,
            timeoutOn ? 1 : 0,
            timeoutMs,
            reveal ? 1 : 0,
            nextOn ? 1 : 0,
            nextDelayMs,
            operator,
            ...wiredOperandInts(operand, needsOperand),
            side,
            reasonMask
        ]);
        setVariableIds([variableSlotOf(variable), wiredOperandVariable(operand, needsOperand)]);
    };

    return (
        <WiredActionBaseView
            hasSpecialInput={true}
            nativeLayout={true}
            advancedAlwaysVisible={true}
            allowScrolling={true}
            showSelection={false}
            requiresFurni={WiredFurniType.STUFF_SELECTION_OPTION_BY_ID}
            save={save}
            validate={validate}
            footer={
                <>
                    <WiredCinematicTargetSection
                        title="wiredfurni.params.cinematic.speech.speakers"
                        targetIsUser={speakerIsUser}
                        onTargetChange={setSpeakerIsUser}
                        furniSlot={0}
                        userSlot={1}
                    />
                    <WiredMergedSourceSection
                        scope="users"
                        title="wiredfurni.params.cinematic.viewers"
                        userSlot={0}
                        userSource={slots.users(0)}
                        headerOption={<span style={{ height: 19 }} />}
                        onChangeUsers={(value) => slots.setUsers(0, value)}
                    />
                </>
            }
        >
            <WiredCollapsibleSection title={LocalizeText('wiredfurni.params.general_box_info')}>
                <WiredText soft wrap text={l('cinematic.speech.usage')} />
            </WiredCollapsibleSection>
            <WiredSection title={l('message')}>
                <WiredMessageEditor
                    height={58}
                    maxLength={MESSAGE_MAX_LENGTH}
                    maxLines={MESSAGE_MAX_LINES}
                    previewStyle={PREVIEW_STYLE}
                    placeholderNames={getWiredTextPlaceholderNames(trigger?.contexts)}
                    value={message}
                    onChange={setMessage}
                />
            </WiredSection>
            <WiredSection title={l('cinematic.speech.lifetime')}>
                <CheckedNumber
                    label={l('cinematic.speech.show_next')}
                    checked={nextOn}
                    value={nextDelayMs}
                    min={0}
                    max={60000}
                    onChecked={setNextOn}
                    onValue={setNextDelayMs}
                />
                <CheckedNumber
                    label={l('cinematic.speech.timeout')}
                    checked={timeoutOn}
                    value={timeoutMs}
                    min={1000}
                    max={60000}
                    onChecked={setTimeoutOn}
                    onValue={setTimeoutMs}
                />
            </WiredSection>
            <WiredSection title={l('cinematic.speech.visual_settings')}>
                <WiredCheckboxOption label={l('cinematic.speech.reveal')} checked={reveal} onChange={setReveal} />
                <WiredText text={l('cinematic.speech.speaker_side')} />
                <WiredDropdown
                    value={side}
                    onChange={setSide}
                    caption={l('cinematic.speech.speaker_side')}
                    options={[0, 1].map((id) => ({ id, label: l(`cinematic.speech.speaker_side.${id}`) }))}
                />
            </WiredSection>
            <WiredCollapsibleSection title={l('cinematic.speech.completion')}>
                <WiredText soft wrap text={l('cinematic.speech.completion.info')} />
                <WiredVariablePicker
                    entries={variableEntries}
                    recentScope="cinematic-speech"
                    selectedToken={variable}
                    onSelect={(entry) => setVariable(entry.token)}
                    onClear={() => setVariable('')}
                />
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 5 }}>
                    <div style={{ width: 100, flex: '0 0 100px' }}>
                        <WiredDropdown
                            value={operator}
                            onChange={setOperator}
                            caption={l('variables.operation.tooltip')}
                            advancedCaption={l('variables.operation.advanced')}
                            options={WIRED_VARIABLE_OPERATIONS.map((id) => ({ id, label: localizeWiredVariableOperation(id), advanced: id >= 40 }))}
                        />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                        <WiredOperandSection
                            title={l('variables.reference_value')}
                            recentScope="cinematic-speech-reference"
                            operand={operand}
                            min={INT_MIN}
                            max={INT_MAX}
                            furniSlot={1}
                            userSlot={2}
                            disabled={!needsOperand}
                            onChange={setOperand}
                            onValidityChange={setOperandValid}
                        />
                    </div>
                </div>
                <WiredText bold text={l('cinematic.speech.completion.when')} />
                <WiredCheckboxGroup>
                    {COMPLETION_REASONS.map((reason, bit) => (
                        <WiredCheckboxOption
                            key={reason}
                            label={l(`cinematic.speech.completion.${reason}`)}
                            checked={(reasonMask & (1 << bit)) !== 0}
                            last={bit === COMPLETION_REASONS.length - 1}
                            onChange={(selected) => setReasonMask((mask) => (selected ? mask | (1 << bit) : mask & ~(1 << bit)))}
                        />
                    ))}
                </WiredCheckboxGroup>
            </WiredCollapsibleSection>
        </WiredActionBaseView>
    );
};
