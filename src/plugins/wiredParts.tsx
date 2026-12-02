import { ComponentType, FC, lazy } from 'react';
import type {
    WiredCheckFieldProps,
    WiredChoiceFieldProps,
    WiredNumberFieldProps,
    WiredSectionProps,
    WiredTeamFieldProps,
    WiredTextFieldProps
} from '../../packages/plugin-sdk';
import { useGuarded } from './publicParts';

type FormParts = typeof import('../components/wired/views/plugin/WiredPluginFormParts');

/** The parts load with the Wired editor, so they add nothing to the start of Volt. */
const lazyPart = <Props extends object>(pick: (parts: FormParts) => ComponentType<Props>) =>
    lazy(() => import('../components/wired/views/plugin/WiredPluginFormParts').then((parts) => ({ default: pick(parts) })));

const SectionPart = lazyPart((parts) => parts.PluginWiredSection);
const NumberPart = lazyPart((parts) => parts.PluginWiredNumberField);
const CheckPart = lazyPart((parts) => parts.PluginWiredCheckField);
const ChoicePart = lazyPart((parts) => parts.PluginWiredChoiceField);
const TeamPart = lazyPart((parts) => parts.PluginWiredTeamField);
const TextPart = lazyPart((parts) => parts.PluginWiredTextField);

const WiredSection: FC<WiredSectionProps> = (props) => <SectionPart {...props} />;

const WiredNumberField: FC<WiredNumberFieldProps> = ({ onChange, ...props }) => {
    const change = useGuarded('input', onChange);

    return <NumberPart {...props} onChange={(value) => change?.(value)} />;
};

const WiredCheckField: FC<WiredCheckFieldProps> = ({ onChange, ...props }) => {
    const change = useGuarded('input', onChange);

    return <CheckPart {...props} onChange={(checked) => change?.(checked)} />;
};

const WiredChoiceField: FC<WiredChoiceFieldProps> = ({ onChange, ...props }) => {
    const change = useGuarded('input', onChange);

    return <ChoicePart {...props} onChange={(index) => change?.(index)} />;
};

const WiredTeamField: FC<WiredTeamFieldProps> = ({ onChange, ...props }) => {
    const change = useGuarded('input', onChange);

    return <TeamPart {...props} onChange={(team) => change?.(team)} />;
};

const WiredTextField: FC<WiredTextFieldProps> = ({ onChange, ...props }) => {
    const change = useGuarded('input', onChange);

    return <TextPart {...props} onChange={(text) => change?.(text)} />;
};

/** The public Wired form parts. Each one is a thin cover over the part that the forms of plugin boxes use. */
export const wiredParts = { WiredSection, WiredNumberField, WiredCheckField, WiredChoiceField, WiredTeamField, WiredTextField };
