import { FC, ReactNode, useRef } from 'react';
import { getNativeVariableId, LocalizeText, tokenOfVariableSlot, variableSlotOf, WIRED_VARIABLE_ABSENT } from '../../../../../api';
import { useWired } from '../../../../../hooks';
import { WiredAdvancedSourceRow } from '../../WiredAdvancedSourceRows';
import { WiredNumberInput } from '../../WiredNumberInput';
import { WiredFurniPickButton } from '../../WiredFurniPickButton';
import { WiredFurniSelectionSourceRow } from '../../WiredFurniSelectionSourceRow';
import { WiredSection } from '../../WiredSection';
import { FURNI_SOURCES, nativeSourceOptions, WiredMergedSourceSection, WiredSourceRowFence } from '../../WiredSourcesSelector';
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

/** The server sends the box defaults when the saved int count is wrong, so the editor does the same. */
export const readCinematicInts = (data: number[] | undefined, defaults: number[]): number[] => (data && data.length >= defaults.length ? data : defaults);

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
        furni: (slot: number, fallback = 0) => furniSources[slot] ?? furniDefaults?.[slot] ?? fallback,
        users: (slot: number) => userSources[slot] ?? userDefaults?.[slot] ?? 0,
        setFurni: (slot: number, value: number) => setFurniSources((current) => withSlot(current, furniDefaults, slot, value)),
        setUsers: (slot: number, value: number) => setUserSources((current) => withSlot(current, userDefaults, slot, value))
    };
};

const PICKED = 100;
const PICKED_SECOND = 101;

/** The pick list that belongs to a furni source: its count for the row, and the button that sends the next picks to it. */
export const useFurniPickRow = (source: number) => {
    const { trigger = null, furniIds = [], secondaryFurniIds = [], activePickSlot = 0, setActivePickSlot = null } = useWired();
    const second = source === PICKED_SECOND;
    const slot = second ? 1 : 0;
    const row = {
        selectionKind: second ? ('secondary' as const) : ('primary' as const),
        selectionActive: activePickSlot === slot,
        selectionCount: second ? secondaryFurniIds.length : furniIds.length,
        selectionLimit: trigger?.maximumItemSelectionCount ?? 0,
        selectionEnabledValues: [PICKED, PICKED_SECOND],
        onSelectionActivate: () => setActivePickSlot?.(slot)
    };
    const toggle = second || source === PICKED
        ? <WiredFurniPickButton kind={row.selectionKind} active={row.selectionActive} onClick={row.onSelectionActivate} />
        : null;

    return { row, toggle };
};

/** A merged furni-or-user picker with the type selector in its header; a furni target shows the picked count. */
export const WiredCinematicTargetSection: FC<{
    title: string;
    targetIsUser: boolean;
    onTargetChange: (isUser: boolean) => void;
    furniSlot: number;
    userSlot: number;
    disabled?: boolean;
    /** The box has two pick lists, so the header shows which one the next pick goes to. */
    dualPicks?: boolean;
}> = ({ title, targetIsUser, onTargetChange, furniSlot, userSlot, disabled = false, dualPicks = false }) => {
    const { trigger = null } = useWired();
    const slots = useWiredSourceSlots();
    const picks = useFurniPickRow(slots.furni(furniSlot, 100));
    const lastSource = useRef<{ furni?: number; user?: number }>({});

    // AIR's merged picker: a type picked for the first time starts on its first allowed source, and a type picked
    // again gets back the source it had.
    const changeType = (isUser: boolean) => {
        if (isUser === targetIsUser) return;

        if (isUser) {
            lastSource.current.furni = slots.furni(furniSlot, 100);
            slots.setUsers(userSlot, lastSource.current.user ?? trigger?.inputSources?.usersAllowed?.[userSlot]?.[0] ?? 0);
        } else {
            lastSource.current.user = slots.users(userSlot);
            slots.setFurni(furniSlot, lastSource.current.furni ?? trigger?.inputSources?.furniAllowed?.[furniSlot]?.[0] ?? 0);
        }

        onTargetChange(isUser);
    };
    const selector = (
        <WiredSourceTypeSelector types={['furni', 'user']} value={targetIsUser ? 'user' : 'furni'} onChange={(type) => changeType(type === 'user')} />
    );

    if (targetIsUser) {
        return (
            <WiredMergedSourceSection
                scope="users"
                title={title}
                userSlot={userSlot}
                userSource={slots.users(userSlot)}
                disabled={disabled}
                headerOption={selector}
                onChangeUsers={(value) => slots.setUsers(userSlot, value)}
            />
        );
    }

    const allowed = trigger?.inputSources?.furniAllowed?.[furniSlot];

    return (
        <WiredSection title={LocalizeText(title)} headerOptionsRight={<>{selector}{dualPicks && picks.toggle}</>}>
            <WiredSourceRowFence disabled={disabled}>
                <WiredFurniSelectionSourceRow
                    bare
                    title={title}
                    options={allowed?.length ? nativeSourceOptions(allowed, 'furni') : FURNI_SOURCES}
                    value={slots.furni(furniSlot, 100)}
                    {...picks.row}
                    showSelectionToggle={false}
                    onChange={(value) => slots.setFurni(furniSlot, value)}
                />
            </WiredSourceRowFence>
        </WiredSection>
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
    onChange: (value: number) => void;
}> = ({ label, value, min, max, precision = 0, disabled = false, onChange }) => (
    <div className="volt-wired__field-row" style={{ gap: 5 }}>
        <WiredText beside className="volt-wired__native-text--offset" text={LocalizeText(label)} />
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

/** The value-or-variable field whose holder picker is a merged furni/user slot pair in its popup; callers place its title. */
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
            inline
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
    <fieldset className={disabled ? 'volt-wired__faded' : ''} disabled={disabled} inert={disabled} style={{ display: 'flex', flexDirection: 'column', gap: 'inherit', minWidth: 0, border: 0, padding: 0, margin: 0 }}>
        {children}
    </fieldset>
);
