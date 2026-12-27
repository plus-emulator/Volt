import { FC, useMemo } from 'react';
import inputRemoveIcon from '../../../../assets/images/wired-ui/input-remove.png';
import { IsTouchLayout, LocalizeText, resolveWiredStyle, useVoltLayout, WIRED_NATIVE_VARIABLE_TARGET, wiredStyleClassName } from '../../../../api';
import { VoltCardView } from '../../../../common';
import { useWiredNativeVariables, useWiredTools } from '../../../../hooks';
import { normalizeWiredValueTarget, WiredActionValueOrVariableSection, WiredValueTargetType } from '../actions/WiredActionValueOrVariableSection';
import { WiredDropdown } from '../WiredDropdown';
import { WiredMiniIconButton } from '../WiredFurniPickButton';
import { WiredNativeContext } from '../WiredNativeContext';
import { useWiredFrameTheme } from '../useWiredFrameTheme';
import { WiredPaletteProvider } from '../WiredPaletteContext';
import { WiredSection } from '../WiredSection';
import { WiredShellButton, WiredShellHeaderView } from '../WiredShellHeaderView';
import { WiredSourceRow } from '../WiredSourcesSelector';
import { WiredSourceTypeSelector } from '../WiredSourceTypeSelector';
import { WiredVariablePicker } from '../WiredVariablePicker';
import { buildWiredVariablePickerEntries, createFallbackVariableEntry, flattenWiredVariablePickerEntries } from '../WiredVariablePickerData';

/** One `PredicatePreset`: the variable target and reference target are 0 furni, 1 user or -10 room. */
export interface WiredContextMenuCondition {
    enabled: boolean;
    mode: number;
    target: number;
    comparison: number;
    option: number;
    value: number;
    referenceTarget: number;
    variable: string;
    reference: string;
}

const MODE_KEYS = ['exists', 'absent', 'matches'];
const MATCHES = 2;
const COMPARISONS = [[0, '<'], [3, '<='], [1, '='], [4, '!='], [5, '>='], [2, '>']] as const;

const comparisonText = (comparison: number) => COMPARISONS.find(([id]) => id === comparison)?.[1] ?? '=';

/** The summary button and remove button of one condition in its section. */
export const WiredContextMenuConditionRow: FC<{ condition: WiredContextMenuCondition; variableName?: string; referenceName?: string; onEdit: () => void; onRemove: () => void }> = ({ condition, variableName, referenceName, onEdit, onRemove }) => {
    const { activeWiredStyle } = useWiredTools();
    const shellStyle = resolveWiredStyle(activeWiredStyle);
    const reference = condition.option === 0 ? String(condition.value) : referenceName ?? '';
    const summary = condition.mode === MATCHES ? `${comparisonText(condition.comparison)} ${reference}` : LocalizeText(`wiredfurni.predicate.${MODE_KEYS[condition.mode] ?? 'exists'}`);

    return (
        <div className="volt-wired__condition-row">
            <WiredShellButton className="volt-wired__condition-label" shellStyle={shellStyle} onClick={onEdit}>
                {variableName ? `${variableName} ${summary}` : LocalizeText('wiredfurni.predicate.edit')}
            </WiredShellButton>
            <WiredMiniIconButton icon={inputRemoveIcon} label={LocalizeText('wiredfurni.context_menu.conditions.remove')} onClick={onRemove} />
        </div>
    );
};

interface WiredContextMenuConditionFrameProps {
    title: string;
    condition: WiredContextMenuCondition;
    targets: WiredValueTargetType[];
    /** The variable's source, then the reference's source. */
    furniSources: number[];
    userSources: number[];
    furniSourceOptions: number[][];
    userSourceOptions: number[];
    onChange: (patch: Partial<WiredContextMenuCondition>) => void;
    onChangeFurniSource: (offset: number, value: number) => void;
    onChangeUserSource: (offset: number, value: number) => void;
    onClose: () => void;
}

/** The 250px condition frame; its changes apply at once, OK and close only hide it. */
export const WiredContextMenuConditionFrame: FC<WiredContextMenuConditionFrameProps> = props => {
    const { title, condition, targets, furniSources, userSources, furniSourceOptions, userSourceOptions, onChange, onChangeFurniSource, onChangeUserSource, onClose } = props;
    const isTouch = IsTouchLayout(useVoltLayout());
    const { activeWiredStyle } = useWiredTools();
    const shellStyle = resolveWiredStyle(activeWiredStyle);
    const { theme, className: paletteClass, style: paletteStyle } = useWiredFrameTheme(shellStyle);
    const { userVariableDefinitions = [], furniVariableDefinitions = [], roomVariableDefinitions = [] } = useWiredNativeVariables();
    const target = normalizeWiredValueTarget(condition.target);
    const entries = useMemo(() => {
        const definitions = target === 'furni' ? furniVariableDefinitions : target === 'user' ? userVariableDefinitions : roomVariableDefinitions;
        const list = buildWiredVariablePickerEntries(target, 'echo', definitions);

        if (!condition.variable || flattenWiredVariablePickerEntries(list).some(entry => entry.token === condition.variable)) return list;

        const fallback = createFallbackVariableEntry(target, condition.variable);

        return fallback ? [fallback, ...list] : list;
    }, [condition.variable, furniVariableDefinitions, roomVariableDefinitions, target, userVariableDefinitions]);

    const sourceRow = (scope: number, offset: number) => {
        if (scope < 0) return null;

        const kind = scope === 0 ? 'furni' : 'users';
        const options = scope === 0 ? furniSourceOptions[offset] : userSourceOptions;
        const current = (scope === 0 ? furniSources : userSources)[offset] ?? 0;
        const change = scope === 0 ? onChangeFurniSource : onChangeUserSource;
        const index = options.indexOf(current);
        const step = (delta: number) => change(offset, options[index < 0 ? 0 : (index + delta + options.length) % options.length]);

        return <WiredSourceRow label={LocalizeText(`wiredfurni.params.sources.${kind}.${current}`)} onNext={() => step(1)} onPrevious={() => step(-1)} />;
    };

    return (
        <WiredNativeContext.Provider value={shellStyle === 'illumina'}>
        <WiredPaletteProvider theme={theme}>
            <VoltCardView windowName="wired-context-menu-condition" className={`volt-wired volt-wired--official ${wiredStyleClassName(shellStyle)} ${paletteClass} volt-wired-condition-frame`}
                theme="primary-slim" isResizable={false} touchPresentation={isTouch ? 'half' : undefined}
                style={isTouch ? undefined : { ...paletteStyle, width: 250, minWidth: 250, maxWidth: 250 }}>
                <div role="dialog" aria-label={title}>
                    <WiredShellHeaderView shellStyle={shellStyle} title={title} onClose={onClose} menuItems={[]} showMenu={false} />
                    <div className="volt-wired-condition-frame__body">
                        <WiredSection title={LocalizeText('wiredfurni.predicate.variable')}
                            headerOptionsRight={<WiredSourceTypeSelector types={targets} value={target} onChange={next => onChange({ target: WIRED_NATIVE_VARIABLE_TARGET[next], variable: '' })} />}>
                            <WiredVariablePicker entries={entries} recentScope="context-menu-condition" selectedToken={condition.variable}
                                onClear={() => onChange({ variable: '' })} onSelect={entry => onChange({ variable: entry.token })} />
                            {sourceRow(condition.target, 0)}
                            <WiredDropdown value={condition.mode} onChange={mode => onChange({ mode })}
                                options={MODE_KEYS.map((key, id) => ({ id, label: LocalizeText(`wiredfurni.predicate.${key}`) }))} />
                            {condition.mode === MATCHES && (
                                <WiredDropdown value={condition.comparison} onChange={comparison => onChange({ comparison })}
                                    options={COMPARISONS.map(([id, label]) => ({ id, label }))} />
                            )}
                        </WiredSection>
                        {condition.mode === MATCHES && (
                            <WiredActionValueOrVariableSection title={LocalizeText('wiredfurni.predicate.value')} targetTitle={LocalizeText('wiredfurni.params.sources.merged.title.variables_reference')}
                                recentScope="context-menu-condition-reference" min={-2147483648} max={2147483647} targetTypes={targets}
                                option={condition.option} onOptionChange={option => onChange({ option })}
                                literal={condition.value} onLiteralChange={value => onChange({ value })}
                                target={normalizeWiredValueTarget(condition.referenceTarget)} onTargetChange={next => onChange({ referenceTarget: WIRED_NATIVE_VARIABLE_TARGET[next] })}
                                variableToken={condition.reference} onVariableTokenChange={reference => onChange({ reference })}
                                popupSources={condition.referenceTarget >= 0 ? sourceRow(condition.referenceTarget, 1) : undefined} />
                        )}
                    </div>
                    <div className="volt-wired__button-row volt-wired-condition-frame__actions">
                        <WiredShellButton shellStyle={shellStyle} onClick={onClose}>{LocalizeText('generic.ok')}</WiredShellButton>
                    </div>
                </div>
            </VoltCardView>
        </WiredPaletteProvider>
        </WiredNativeContext.Provider>
    );
};
