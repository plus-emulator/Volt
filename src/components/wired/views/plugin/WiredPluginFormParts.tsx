import { FC, ReactNode, useId } from 'react';
import { LocalizeText } from '../../../../api';
import { WiredDropdown } from '../WiredDropdown';
import { WiredNumberInput } from '../WiredNumberInput';
import { WiredCheckboxOption, WiredRadioGroup } from '../WiredOptions';
import { WiredSection } from '../WiredSection';
import { WiredSlider } from '../WiredSlider';
import { WiredTextInput } from '../WiredTextInput';

/** The Wired form parts that a form of a plugin box is built from. Labels and options are plain text. */

/** A longer range gets only the number field: a slider step would be too small to hit. */
const LONGEST_SLIDER_RANGE = 1000;
/** More options go into a drop-down list. */
const MOST_RADIO_OPTIONS = 6;
const TEAMS = [1, 2, 3, 4];

const inputWidth = (min: number, max: number) => Math.max(String(min).length, String(max).length) * 7 + 12;

export const PluginWiredSection: FC<{ title?: string; children?: ReactNode }> = ({ title, children = null }) => (
    <WiredSection title={title === undefined ? null : String(title)}>{children}</WiredSection>
);

export const PluginWiredNumberField: FC<{ label: string; value: number; min: number; max: number; onChange: (value: number) => void }> = ({ label, value, min, max, onChange }) => (
    <WiredSection
        title={String(label)}
        titleOffset={2}
        headerOption={<WiredNumberInput ariaLabel={String(label)} max={max} min={min} value={value} width={inputWidth(min, max)} onChange={onChange} />}
    >
        {max - min <= LONGEST_SLIDER_RANGE && <WiredSlider max={max} min={min} value={value} onChange={onChange} />}
    </WiredSection>
);

export const PluginWiredCheckField: FC<{ label: string; checked: boolean; onChange: (checked: boolean) => void }> = ({ label, checked, onChange }) => (
    <WiredSection>
        <WiredCheckboxOption last checked={!!checked} label={String(label)} onChange={onChange} />
    </WiredSection>
);

export const PluginWiredChoiceField: FC<{ label: string; options: string[]; value: number; onChange: (index: number) => void }> = ({ label, options, value, onChange }) => {
    const name = useId();
    const choices = (Array.isArray(options) ? options : []).map((option, index) => ({ id: index, label: String(option) }));

    return (
        <WiredSection title={String(label)}>
            {choices.length > MOST_RADIO_OPTIONS ? (
                <WiredDropdown options={choices} value={value} onChange={onChange} />
            ) : (
                <WiredRadioGroup name={name} options={choices} value={value} onChange={onChange} />
            )}
        </WiredSection>
    );
};

export const PluginWiredTeamField: FC<{ label: string; value: number; onChange: (team: number) => void }> = ({ label, value, onChange }) => {
    const name = useId();

    return (
        <WiredSection title={String(label)}>
            <WiredRadioGroup
                columns={2}
                name={name}
                options={TEAMS.map((id) => ({ id, label: LocalizeText(`wiredfurni.params.team.${id}`) }))}
                value={value}
                onChange={onChange}
            />
        </WiredSection>
    );
};

export const PluginWiredTextField: FC<{ label: string; value: string; maxLength?: number; disabled?: boolean; onChange: (text: string) => void }> = ({
    label,
    value,
    maxLength = 0,
    disabled = false,
    onChange
}) => (
    <WiredSection title={String(label)}>
        <WiredTextInput disabled={disabled} maxLength={maxLength} value={value ?? ''} onChange={onChange} />
    </WiredSection>
);
