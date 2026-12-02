import { ChangeEvent, createContext, FC, useContext, useEffect } from 'react';
import type {
    ButtonProps,
    CheckboxProps,
    FlexProps,
    InputProps,
    PlaceProps,
    ProgressBarProps,
    ScrollAreaProps,
    TabsProps,
    TextProps,
    WindowProps
} from '../../packages/plugin-sdk';
import { localizeWithFallback } from '../api';
import {
    Button as VoltButton,
    ClassicScrollAreaView,
    LayoutLoadingSpinnerView,
    LayoutProgressBar,
    Text as VoltText,
    VoltCardContentView,
    VoltCardHeaderView,
    VoltCardTabsItemView,
    VoltCardTabsView,
    VoltCardView
} from '../common';
import { isPlaceName, PlaceView } from '../shell/namedPlaces';
import { guard, PluginInstance } from './pluginRuntime';
import { addPluginProblem, addThemeProblem, usePluginStatus } from './pluginStatus';

interface PluginScope {
    plugin: PluginInstance | null;
    windowId: string;
    close: () => void;
}

/** The plugin and the window that a public part is drawn in. Theme parts have no plugin. */
export const PluginScopeContext = createContext<PluginScope>({ plugin: null, windowId: '', close: () => {} });

const callSafely =
    <Args extends unknown[]>(fn: (...args: Args) => unknown) =>
    (...args: Args) => {
        try {
            const result = fn(...args);

            if (result instanceof Promise) result.catch((error) => console.error('[plugins] a handler failed', error));
        } catch (error) {
            console.error('[plugins] a handler failed', error);
        }
    };

/** A handler that a plugin gave to a public part. It never throws into Volt, and its errors count for the plugin. */
const useGuarded = <Args extends unknown[]>(kind: string, fn: ((...args: Args) => unknown) | undefined) => {
    const { plugin } = useContext(PluginScopeContext);

    if (typeof fn !== 'function') return undefined;

    return plugin ? guard(plugin, kind, fn) : callSafely(fn);
};

const GAP_CLASSES = { 0: 'gap-0', 1: 'gap-1', 2: 'gap-2', 3: 'gap-3' } as const;

const Window: FC<WindowProps> = ({ title, width, height, children }) => {
    const { plugin, windowId, close } = useContext(PluginScopeContext);

    return (
        <VoltCardView uniqueKey={windowId || null} isResizable={false} style={{ width, height }} data-volt-plugin={plugin?.id}>
            <VoltCardHeaderView headerText={String(title ?? '')} onCloseClick={close} />
            <VoltCardContentView gap={2}>{children}</VoltCardContentView>
        </VoltCardView>
    );
};

const Button: FC<ButtonProps> = ({ onClick, disabled, variant = 'primary', children }) => {
    const click = useGuarded('click', onClick);

    return (
        <VoltButton disabled={disabled} variant={variant === 'danger' ? 'danger' : variant === 'secondary' ? 'secondary' : 'primary'} onClick={() => click?.()}>
            {children}
        </VoltButton>
    );
};

const TEXT_VARIANTS = { normal: 'black', gray: 'gray', danger: 'danger', success: 'success' } as const;

const Text: FC<TextProps> = ({ bold, small, center, variant = 'normal', children }) => (
    <VoltText bold={bold} small={small} center={center} variant={TEXT_VARIANTS[variant] ?? 'black'}>
        {children}
    </VoltText>
);

const Tabs: FC<TabsProps> = ({ tabs, active, onChange }) => {
    const change = useGuarded('click', onChange);

    return (
        <VoltCardTabsView>
            {(Array.isArray(tabs) ? tabs : []).map((tab) => (
                <VoltCardTabsItemView key={tab.id} isActive={tab.id === active} count={tab.count ?? 0} onClick={() => change?.(tab.id)}>
                    {String(tab.label)}
                </VoltCardTabsItemView>
            ))}
        </VoltCardTabsView>
    );
};

const Input: FC<InputProps> = ({ value, onChange, placeholder, maxLength, type = 'text', disabled }) => {
    const change = useGuarded('input', onChange);

    return (
        <input
            className="form-control form-control-sm w-full"
            type={type === 'number' ? 'number' : 'text'}
            value={value ?? ''}
            placeholder={placeholder}
            maxLength={maxLength}
            disabled={disabled}
            onChange={(event: ChangeEvent<HTMLInputElement>) => change?.(event.target.value)}
        />
    );
};

const Checkbox: FC<CheckboxProps> = ({ checked, onChange, label, disabled }) => {
    const change = useGuarded('input', onChange);

    return (
        <label className="flex items-center gap-1">
            <input className="form-check-input" type="checkbox" checked={!!checked} disabled={disabled} onChange={(event) => change?.(event.target.checked)} />
            {label !== undefined && <VoltText>{String(label)}</VoltText>}
        </label>
    );
};

const Flex: FC<FlexProps> = ({ column, gap = 0, center, wrap, children }) => (
    <div
        className={[
            'flex',
            column && 'flex-col',
            GAP_CLASSES[gap] ?? 'gap-0',
            center && 'items-center justify-center',
            wrap && 'flex-wrap'
        ]
            .filter(Boolean)
            .join(' ')}
    >
        {children}
    </div>
);

const Column: FC<Omit<FlexProps, 'column'>> = (props) => <Flex {...props} column />;

const ScrollArea: FC<ScrollAreaProps> = ({ height, maxHeight, children }) => (
    <ClassicScrollAreaView style={{ height, maxHeight }}>
        <div className="flex flex-col gap-1">{children}</div>
    </ClassicScrollAreaView>
);

const ProgressBar: FC<ProgressBarProps> = ({ value, max = 100, text }) => <LayoutProgressBar progress={value} maxProgress={max} text={text} />;

const LoadingSpinner: FC<{}> = () => (
    <div className="flex items-center gap-1" role="status">
        <LayoutLoadingSpinnerView />
        <VoltText variant="gray">{localizeWithFallback('generic.loading', 'Loading...')}</VoltText>
    </div>
);

/** Only a theme part takes a named place. In a plugin window, or with a name that is not a place, it is a plain element. */
const Place: FC<PlaceProps> = ({ name, id, className, style }) => {
    const { plugin } = useContext(PluginScopeContext);
    const problem = plugin ? `<Place name="${name}"> is only for themes, so it takes no place in a plugin window` : isPlaceName(name) ? null : `"${name}" is not the name of a place`;

    useEffect(() => {
        if (!problem) return;

        const themeId = usePluginStatus.getState().theme?.id;

        if (plugin) {
            console.warn(`[plugins] ${plugin.id}: ${problem}`);
            addPluginProblem(plugin.id, 'place', new Error(problem), false);
        } else if (themeId) {
            console.warn(`[theme] ${themeId}: ${problem}`);
            addThemeProblem(themeId, 'place', new Error(problem), false);
        }
    }, [plugin, problem]);

    if (problem) return <div id={id} className={className} style={style} />;

    return <PlaceView name={name} standard={false} id={id} className={className} style={style} />;
};

/** The public interface parts of the stable API. Each one is a thin cover over the part Volt uses itself. */
export const publicParts = { Window, Button, Text, Tabs, Input, Checkbox, Flex, Column, ScrollArea, ProgressBar, LoadingSpinner, Place };
