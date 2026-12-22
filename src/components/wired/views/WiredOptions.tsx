import { FC, ReactNode } from 'react';
import { LocalizeText } from '../../../api';
import { Text } from '../../../common';
import { useThemeLookActive } from '../../../plugins/useThemeLookActive';
import { useWiredNative } from './WiredNativeContext';
import { WiredSection } from './WiredSection';
import { WiredText } from './WiredText';

const optionLabel = (label: ReactNode, wrap = true) => (typeof label === 'string' ? <WiredText beside={!wrap} wrap={wrap} text={label} /> : <span className="volt-wired__text">{label}</span>);

export interface WiredRadioOption {
    id: number;
    label: ReactNode;
    disabled?: boolean;
    /** Forces the option onto its own row, spanning the remaining columns. */
    newLine?: boolean;
    /** RadioButtonParam's attached preset, drawn under the option (optionExtraUnderSpacing/LeftMargin). */
    extra?: ReactNode;
    /** RadioButtonParam.extra1: same-row preset, disabled until this option is selected. */
    inlineExtra?: ReactNode;
    /** How often AIR has laid out the row with inlineExtra; 1 for an editor that opens and shows or hides no rows. */
    layoutPasses?: number;
}

const FIELD_HEIGHT = 21;
const LABEL_HEIGHT = 16;

/** RadioButtonPreset.resizeToWidth centres the label on the field, but counts the label's last offset as part of its height. */
const inlineLabelOffset = (layoutPasses: number) => {
    let offset = 0;

    for (let pass = 0; pass < layoutPasses; pass++) offset = Math.trunc((FIELD_HEIGHT - LABEL_HEIGHT - offset) / 2);

    return offset;
};

export interface WiredRadioGroupProps {
    name: string;
    options: WiredRadioOption[];
    value: number;
    onChange: (id: number) => void;
    columns?: number;
}

/** RadioGroupPreset: 11x12 radio bitmaps with a 3px gap to the label, rows 4px apart (20px high, the last 16px). */
export const WiredRadioGroup: FC<WiredRadioGroupProps> = ({ name, options, value, onChange, columns = 1 }) =>
{
    // Habbo greys the fields of an option that is not picked; a theme keeps its own look for them.
    const fade = useThemeLookActive() ? undefined : 0.5;

    // The Illumina bitmaps belong to the Illumina frame; the other frames keep their own plain radio rows.
    if (!useWiredNative())
    {
        return (
            <div className="flex flex-col gap-1">
                {options.map((option) => (
                    <div key={option.id} className="flex flex-col gap-1">
                        <div style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                        <label className="flex gap-1">
                            <input checked={value === option.id} className="form-check-input" disabled={option.disabled} name={name} type="radio" onChange={() => onChange(option.id)} />
                            <Text>{option.label}</Text>
                        </label>
                        {option.inlineExtra && <fieldset disabled={option.disabled || value !== option.id} inert={option.disabled || value !== option.id} style={{ minWidth: 0, border: 0, padding: 0, margin: 0 }}>{option.inlineExtra}</fieldset>}
                        </div>
                        {option.extra && <fieldset disabled={option.disabled || value !== option.id} inert={option.disabled || value !== option.id} style={{ minWidth: 0, border: 0, padding: 0, margin: 0 }}>{option.extra}</fieldset>}
                    </div>
                ))}
            </div>
        );
    }

    return (
        <div className="volt-wired__options volt-wired__options--radio" style={{ gridTemplateColumns: `repeat(${columns}, round(down, calc((100% - ${(columns - 1) * 5}px) / ${columns}), 1px))` }}>
            {options.map((option, index) => (
                <div key={option.id} className="volt-wired__option-cell" style={option.newLine ? { gridColumn: '1 / -1' } : undefined}>
                    <div className={option.inlineExtra ? 'volt-wired__field-row' : ''} style={option.inlineExtra ? { gap: 3 } : undefined}>
                    <label className={`volt-wired__option ${index === options.length - 1 ? 'is-last' : ''} ${option.disabled ? 'is-disabled' : ''}`} style={option.inlineExtra ? { marginTop: inlineLabelOffset(option.layoutPasses ?? 1) } : undefined}>
                        <input checked={value === option.id} disabled={option.disabled} name={name} type="radio" onChange={() => onChange(option.id)} />
                        {optionLabel(option.label, !option.inlineExtra)}
                    </label>
                    {option.inlineExtra && <fieldset disabled={option.disabled || value !== option.id} inert={option.disabled || value !== option.id} style={{ minWidth: 0, border: 0, padding: 0, margin: 0, opacity: option.disabled || value !== option.id ? fade : undefined }}>{option.inlineExtra}</fieldset>}
                    </div>
                    {option.extra && <fieldset className="volt-wired__option-extra" disabled={option.disabled || value !== option.id} inert={option.disabled || value !== option.id} style={{ minWidth: 0, border: 0, padding: 0, marginTop: 0, marginRight: 0, marginBottom: 0, opacity: option.disabled || value !== option.id ? fade : undefined }}>{option.extra}</fieldset>}
                </div>
            ))}
        </div>
    );
};

export interface WiredCheckboxOptionProps {
    label: ReactNode;
    checked: boolean;
    onChange: (checked: boolean) => void;
    disabled?: boolean;
    last?: boolean;
    wrap?: boolean;
}

/** CheckboxOptionPreset: 19x20 checkbox bitmap, label 2px lower, 4px of spacing below unless last. */
export const WiredCheckboxOption: FC<WiredCheckboxOptionProps> = ({ label, checked, onChange, disabled = false, last = false, wrap = true }) =>
{
    if (!useWiredNative())
    {
        return (
            <label className="flex gap-1">
                <input checked={checked} className="form-check-input" disabled={disabled} type="checkbox" onChange={(event) => onChange(event.target.checked)} />
                <Text>{label}</Text>
            </label>
        );
    }

    return (
        <label className={`volt-wired__option volt-wired__option--checkbox ${last ? 'is-last' : ''} ${disabled ? 'is-disabled' : ''}`}>
            <input checked={checked} disabled={disabled} type="checkbox" onChange={(event) => onChange(event.target.checked)} />
            {optionLabel(label, wrap)}
        </label>
    );
};

export const WiredCheckboxGroup: FC<{ children: ReactNode }> = ({ children }) => (useWiredNative() ? <div className="volt-wired__options volt-wired__options--checkbox">{children}</div> : <div className="flex flex-col gap-1">{children}</div>);

export interface WiredQuantifierSectionProps {
    name: string;
    /** class_2908 quantifier type: users for the actor conditions, furni for the furni conditions. */
    kind: 'users' | 'furni';
    negative?: boolean;
    value: number;
    onChange: (id: number) => void;
}

/** The advanced quantifier section (createAdvancedSections): "wiredfurni.params.quantifier.<kind>[.neg].<id>" options. */
export const WiredQuantifierSection: FC<WiredQuantifierSectionProps> = ({ name, kind, negative = false, value, onChange }) => (
    <WiredSection title={LocalizeText('wiredfurni.params.quantifier_selection')}>
        <WiredRadioGroup
            name={name}
            options={[0, 1].map((id) => ({ id, label: LocalizeText(`wiredfurni.params.quantifier.${kind}${negative ? '.neg' : ''}.${id}`) }))}
            value={value}
            onChange={onChange}
        />
    </WiredSection>
);
