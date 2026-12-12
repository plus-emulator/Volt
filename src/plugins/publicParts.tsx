import { ChangeEvent, createContext, FC, ReactNode, useContext, useEffect } from 'react';
import type {
    AvatarImageProps,
    BadgeImageProps,
    ButtonProps,
    CheckboxProps,
    CurrencyIconProps,
    DropdownProps,
    FlexProps,
    FormGroupProps,
    FurniImageProps,
    GridProps,
    InputProps,
    PetImageProps,
    PartId,
    PlaceProps,
    ProgressBarProps,
    ScrollAreaProps,
    SliderProps,
    TabsProps,
    TextProps,
    VoltPartProps,
    WindowProps
} from '../../packages/plugin-sdk';
import { localizeWithFallback } from '../api';
import { pickDarkMode, pickTheme, STANDARD_THEME, useThemeChoice } from './themeChoice';
import {
    ClassicScrollAreaView,
    LayoutAvatarImageView,
    LayoutBadgeImageView,
    LayoutCurrencyIcon,
    LayoutFurniImageView,
    LayoutLoadingSpinnerView,
    LayoutPetImageView,
    LayoutProgressBar,
    Slider as VoltSlider,
    Button as VoltButton,
    Text as VoltText,
    VoltCardContentView,
    VoltCardHeaderView,
    VoltCardTabsItemView,
    VoltCardTabsView,
    VoltCardView
} from '../common';
import { HabboDropMenuView } from '../common/dropmenu/HabboDropMenuView';
import { InterfacePart, isPartId } from '../shell/interfacePart';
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
export const useGuarded = <Args extends unknown[]>(kind: string, fn: ((...args: Args) => unknown) | undefined) => {
    const { plugin } = useContext(PluginScopeContext);

    if (typeof fn !== 'function') return undefined;

    return plugin ? guard(plugin, kind, fn) : callSafely(fn);
};

const GAP_CLASSES = { 0: 'gap-0', 1: 'gap-1', 2: 'gap-2', 3: 'gap-3' } as const;

const Window: FC<WindowProps> = ({ title, width, height, children }) => {
    const { plugin, windowId, close } = useContext(PluginScopeContext);

    return (
        <VoltCardView className="volt-plugin-window" uniqueKey={windowId || null} frameStyle={3} isResizable={false} style={{ width, height }} data-volt-plugin={plugin?.id}>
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

const Dropdown = <T extends string | number>({ options, value, onChange, disabled }: DropdownProps<T>): ReactNode => {
    const change = useGuarded('input', onChange);
    const list = (Array.isArray(options) ? options : []).map((option) => ({ value: option.value, label: String(option.label) }));
    const selected = list.find((option) => option.value === value);

    return <HabboDropMenuView label={selected?.label ?? ''} options={list} value={value} disabled={disabled} onSelect={(next: T) => change?.(next)} />;
};

const Grid: FC<GridProps> = ({ columns, gap = 1, children }) => (
    <div
        className={`grid ${GAP_CLASSES[gap] ?? 'gap-1'}`}
        style={{ gridTemplateColumns: columns > 0 ? `repeat(${Math.floor(columns)}, minmax(0, 1fr))` : 'repeat(auto-fill, minmax(40px, 1fr))' }}
    >
        {children}
    </div>
);

const FormGroup: FC<FormGroupProps> = ({ label, children }) => (
    <div className="form-group flex flex-col gap-1">
        {label !== undefined && <VoltText bold>{String(label)}</VoltText>}
        {children}
    </div>
);

const Slider: FC<SliderProps> = ({ value, onChange, min = 0, max = 100, step = 1, disabled }) => {
    const change = useGuarded('input', onChange);

    return <VoltSlider value={Number(value) || 0} min={min} max={max} step={step} disabled={disabled} onChange={(next: number | number[]) => change?.(Array.isArray(next) ? next[0] : next)} />;
};

/** A head fills its parent, so it gets a box of its own. */
const AvatarImage: FC<AvatarImageProps> = ({ figure, gender = 'M', direction = 2, headOnly, scale = 1 }) => {
    const image = <LayoutAvatarImageView figure={String(figure ?? '')} gender={gender === 'F' ? 'F' : 'M'} direction={direction} headOnly={headOnly} scale={scale} />;

    return headOnly ? <div style={{ position: 'relative', width: 54 * scale, height: 62 * scale }}>{image}</div> : image;
};

const FurniImage: FC<FurniImageProps> = ({ typeId, kind = 'floor', direction = 2 }) => (
    <LayoutFurniImageView productType={kind === 'wall' ? 'i' : 's'} productClassId={Number(typeId)} direction={direction} />
);

const BadgeImage: FC<BadgeImageProps> = ({ code, isGroup, grayscale, scale = 1 }) => (
    <LayoutBadgeImageView badgeCode={String(code ?? '')} isGroup={isGroup} isGrayscale={grayscale} scale={scale} />
);

const PetImage: FC<PetImageProps> = ({ typeId, paletteId = 0, color = 0xffffff, direction = 2, headOnly }) => (
    <LayoutPetImageView typeId={Number(typeId)} paletteId={paletteId} petColor={color} direction={direction} headOnly={headOnly} />
);

const CurrencyIcon: FC<CurrencyIconProps> = ({ type, big }) => <LayoutCurrencyIcon type={Number(type)} big={big} />;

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

/** Only a theme draws Volt parts. In a plugin window, or with an id that is not a part, it draws nothing. */
const VoltPart = <Id extends PartId>(props: VoltPartProps<Id>) => {
    const { id } = props;
    const { plugin } = useContext(PluginScopeContext);
    const problem = plugin ? `<VoltPart id="${id}"> is only for themes, so it draws nothing in a plugin window` : isPartId(id) ? null : `"${id}" is not the id of a part`;

    useEffect(() => {
        if (!problem) return;

        const themeId = usePluginStatus.getState().theme?.id;

        if (plugin) {
            console.warn(`[plugins] ${plugin.id}: ${problem}`);
            addPluginProblem(plugin.id, 'part', new Error(problem), false);
        } else if (themeId) {
            console.warn(`[theme] ${themeId}: ${problem}`);
            addThemeProblem(themeId, 'part', new Error(problem), false);
        }
    }, [plugin, problem]);

    if (problem) return null;

    // The part is read when it draws, never while this file loads.
    const AnyInterfacePart = InterfacePart as FC<VoltPartProps>;

    return <AnyInterfacePart {...props} />;
};
/** The themes that the hotel offers, the pick of the player and the dark mode switch, for a theme that draws its own settings. Nothing when there is nothing to pick. */
const ThemePicker: FC<{}> = () => {
    const { options, current, notice, hasDarkMode, darkMode } = useThemeChoice();

    if (!options.length && !hasDarkMode) return null;

    return (
        <div className="flex flex-col gap-1" data-volt-part="theme-picker">
            {options.length > 0 && (
                <Dropdown
                    options={options.map((option) => ({ value: option.id, label: option.id === STANDARD_THEME ? localizeWithFallback('volt.theme.standard', 'Standard') : option.name }))}
                    value={current}
                    onChange={pickTheme}
                />
            )}
            {hasDarkMode && <Checkbox checked={darkMode} label={localizeWithFallback('volt.theme.dark', 'Dark mode')} onChange={pickDarkMode} />}
            {notice && <VoltText variant="danger">{notice}</VoltText>}
        </div>
    );
};

/** The public interface parts of the stable API. Each one is a thin cover over the part Volt uses itself. */
export const publicParts = {
    Window,
    Button,
    Text,
    Tabs,
    Input,
    Checkbox,
    Flex,
    Column,
    ScrollArea,
    ProgressBar,
    LoadingSpinner,
    Place,
    Dropdown,
    Grid,
    FormGroup,
    Slider,
    AvatarImage,
    FurniImage,
    BadgeImage,
    PetImage,
    CurrencyIcon,
    VoltPart,
    ThemePicker
};
