import { FC, ReactNode } from 'react';
import { getNativeVariableId, LocalizeText, tokenOfVariableSlot, variableSlotOf, WIRED_VARIABLE_ABSENT } from '../../../../../api';
import { useWired } from '../../../../../hooks';
import { WiredAdvancedSourceRow } from '../../WiredAdvancedSourceRows';
import { WiredNumberInput } from '../../WiredNumberInput';
import { WiredMergedSourceSection } from '../../WiredSourcesSelector';
import { WiredSourceTypeSelector } from '../../WiredSourceTypeSelector';
import { WiredText } from '../../WiredText';
import {
    getWiredValueTargetCode,
    normalizeWiredValueTarget,
    WiredActionValueOrVariableSection,
    WiredValueTargetType
} from '../WiredActionValueOrVariableSection';

/** WiredStyle.warningTextColor of the light styles. */
export const WIRED_WARNING_TEXT_COLOR = 0xb45f06;

export const CINEMATIC_VIEWERS: WiredAdvancedSourceRow = { kind: 'users', slot: 0, title: 'wiredfurni.params.cinematic.viewers' };

export const clampInt = (value: number | undefined, min: number, max: number, fallback: number) =>
    value === undefined || !Number.isFinite(value) ? fallback : Math.min(max, Math.max(min, Math.trunc(value)));

const withSlot = (sources: number[], defaults: number[] | undefined, slot: number, value: number) => {
    const next = [...sources];

    for (let index = next.length; index < slot; index++) next[index] = defaults?.[index] ?? 0;

    next[slot] = value;

    return next;
};

/** Reads and writes the box's own furni and user source slots, which every save sends. */
export const useWiredSourceSlots = () => {
    const { trigger = null, furniSources = [], userSources = [], setFurniSources = null, setUserSources = null } = useWired();
    const furniDefaults = trigger?.inputSources?.furniDefaults;
    const userDefaults = trigger?.inputSources?.userDefaults;

    return {
        furni: (slot: number) => furniSources[slot] ?? furniDefaults?.[slot] ?? 0,
        users: (slot: number) => userSources[slot] ?? userDefaults?.[slot] ?? 0,
        setFurni: (slot: number, value: number) => setFurniSources((current) => withSlot(current, furniDefaults, slot, value)),
        setUsers: (slot: number, value: number) => setUserSources((current) => withSlot(current, userDefaults, slot, value))
    };
};

/** A merged furni-or-user picker with the type selector in its header. */
export const WiredCinematicTargetSection: FC<{
    title: string;
    targetIsUser: boolean;
    onTargetChange: (isUser: boolean) => void;
    furniSlot: number;
    userSlot: number;
    disabled?: boolean;
}> = ({ title, targetIsUser, onTargetChange, furniSlot, userSlot, disabled = false }) => {
    const slots = useWiredSourceSlots();

    return (
        <WiredMergedSourceSection
            scope={targetIsUser ? 'users' : 'furni'}
            title={title}
            furniSlot={furniSlot}
            userSlot={userSlot}
            furniSource={slots.furni(furniSlot)}
            userSource={slots.users(userSlot)}
            disabled={disabled}
            headerOption={
                <WiredSourceTypeSelector
                    types={['furni', 'user']}
                    value={targetIsUser ? 'user' : 'furni'}
                    onChange={(type) => onTargetChange(type === 'user')}
                />
            }
            onChangeFurni={(value) => slots.setFurni(furniSlot, value)}
            onChangeUsers={(value) => slots.setUsers(userSlot, value)}
        />
    );
};

/** A label with a number field on the same row. */
export const WiredLabelledNumber: FC<{
    label: string;
    value: number;
    min: number;
    max: number;
    precision?: number;
    disabled?: boolean;
    prefix?: ReactNode;
    onChange: (value: number) => void;
}> = ({ label, value, min, max, precision = 0, disabled = false, prefix = null, onChange }) => (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 5 }}>
        {prefix ?? <WiredText text={LocalizeText(label)} />}
        <WiredNumberInput
            ariaLabel={LocalizeText(label)}
            width={45}
            value={value}
            min={min}
            max={max}
            precision={precision}
            disabled={disabled}
            onChange={onChange}
        />
    </div>
);

/** A value-or-variable field, saved as the ints [option, number, target] plus one variable id. */
export interface WiredOperand {
    option: number;
    literal: number;
    target: WiredValueTargetType;
    token: string;
}

export const readWiredOperand = (data: number[], index: number, variableId: string | undefined, min: number, max: number): WiredOperand => ({
    option: data[index] === 1 ? 1 : 0,
    literal: clampInt(data[index + 1], min, max, min),
    target: normalizeWiredValueTarget(data[index + 2] ?? 0),
    token: data[index] === 1 ? tokenOfVariableSlot(variableId) : ''
});

export const wiredOperandInts = (operand: WiredOperand, enabled = true) =>
    enabled ? [operand.option, operand.literal, getWiredValueTargetCode(operand.target)] : [0, operand.literal, getWiredValueTargetCode(operand.target)];

export const wiredOperandVariable = (operand: WiredOperand, enabled = true) =>
    enabled && operand.option === 1 ? variableSlotOf(operand.token) : WIRED_VARIABLE_ABSENT;

export const isWiredOperandValid = (operand: WiredOperand, min: number, max: number) =>
    operand.option === 1 ? !!getNativeVariableId(operand.token) : Number.isInteger(operand.literal) && operand.literal >= min && operand.literal <= max;

/** The value-or-variable section whose holder picker is a merged furni/user slot pair in its popup. */
export const WiredOperandSection: FC<{
    title: string;
    recentScope: string;
    operand: WiredOperand;
    min: number;
    max: number;
    furniSlot: number;
    userSlot: number;
    disabled?: boolean;
    onChange: (operand: WiredOperand) => void;
    onValidityChange?: (valid: boolean) => void;
}> = ({ title, recentScope, operand, min, max, furniSlot, userSlot, disabled = false, onChange, onValidityChange }) => {
    const slots = useWiredSourceSlots();

    return (
        <WiredActionValueOrVariableSection
            title={title}
            targetTitle={LocalizeText('wiredfurni.params.variables.reference_value.target')}
            recentScope={recentScope}
            min={min}
            max={max}
            option={operand.option}
            onOptionChange={(option) => onChange({ ...operand, option })}
            literal={operand.literal}
            onLiteralChange={(literal) => onChange({ ...operand, literal })}
            target={operand.target}
            onTargetChange={(target) => onChange({ ...operand, target })}
            variableToken={operand.token}
            onVariableTokenChange={(token) => onChange({ ...operand, token })}
            disabled={disabled}
            onValidityChange={onValidityChange}
            popupSources={
                <WiredMergedSourceSection
                    bare
                    scope={operand.target}
                    title="wiredfurni.params.sources.merged.title.variables_reference"
                    furniSlot={furniSlot}
                    userSlot={userSlot}
                    furniSource={slots.furni(furniSlot)}
                    userSource={slots.users(userSlot)}
                    disabled={disabled}
                    onChangeFurni={(value) => slots.setFurni(furniSlot, value)}
                    onChangeUsers={(value) => slots.setUsers(userSlot, value)}
                />
            }
        />
    );
};

/** Greys out and blocks a part of the editor, like a disabled AIR section. */
export const WiredDisabledFence: FC<{ disabled: boolean; children?: ReactNode }> = ({ disabled, children = null }) => (
    <fieldset disabled={disabled} inert={disabled} style={{ minWidth: 0, border: 0, padding: 0, margin: 0, opacity: disabled ? 0.5 : undefined }}>
        {children}
    </fieldset>
);
