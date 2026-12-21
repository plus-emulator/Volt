import { FC, useState } from 'react';
import { IsPhoneLayout, IsTouchLayout, localizeWithFallback, useVoltLayout } from '../../api';
import trashIcon from '../../assets/images/wired/native/menu_trash.png';
import contextIcon from '../../assets/images/wired/native/menu_variable_context.png';
import furniIcon from '../../assets/images/wired/native/menu_variable_furni.png';
import globalIcon from '../../assets/images/wired/native/menu_variable_global.png';
import userIcon from '../../assets/images/wired/native/menu_variable_user.png';
import { VARIABLES_ELEMENTS } from './WiredCreatorTools.constants';
import { VariablesElementButton, VariablesElementType, VariableTextValue } from './WiredCreatorTools.types';
import { WiredMenuButton, WiredMenuButtonIcon, WiredMenuPanel, WiredMenuTable, WiredMenuTitle } from './WiredMenuParts';
import { useWiredCreatorToolsUiStore } from './wiredCreatorToolsUiStore';
import type { PluginMenuItem } from '../../plugins/PluginSlots';

const PICKER_COLUMNS = [{ key: 'name', title: '', factor: 1, align: 'left' as const }];

const TYPE_ICONS: Partial<Record<VariablesElementType, string>> = { furni: furniIcon, user: userIcon, global: globalIcon, context: contextIcon };

/** One picker row: the variable's name, which is also how the picker tells variables apart. */
export interface VariablePickerRow {
    key: string;
}

export interface WiredVariablesTabViewProps {
    variablePickerDefinitions: VariablePickerRow[];
    selectedVariableDefinition: VariablePickerRow | null;
    onPickVariable: (key: string) => void;
    canVariableHighlight: boolean;
    variableManageCanOpen: boolean;
    onOpenManagePanel: () => void;
    arrayInspectorCanOpen: boolean;
    onOpenArrayInspector: () => void;
    canVariableClear: boolean;
    onClearVariable: () => void;
    selectedVariableProperties: { key: string; value: string }[];
    selectedVariableTextValues: VariableTextValue[];
    /** No variable is selected or it has no text connector: the Text values table is disabled. */
    textValuesDisabled?: boolean;
    /** Set together with `onVariablesTypeChange` to drive the type from outside the creator tools store. */
    variablesType?: VariablesElementType;
    onVariablesTypeChange?: (type: VariablesElementType) => void;
    variableElements?: VariablesElementButton[];
    showHighlight?: boolean;
    showArrayInspector?: boolean;
    /** Plugin buttons for the picked variable, after the buttons of Volt. */
    pluginEntries?: PluginMenuItem[];
    showTextValues?: boolean;
    clearLabel?: string;
    onOpenWebApiExplorer?: () => void;
    /** Shown in the picker while it has nothing to list. */
    emptyPickerText?: string;
}

export const WiredVariablesTabView: FC<WiredVariablesTabViewProps> = ({
    variablePickerDefinitions,
    selectedVariableDefinition,
    onPickVariable,
    canVariableHighlight,
    variableManageCanOpen,
    onOpenManagePanel,
    arrayInspectorCanOpen,
    onOpenArrayInspector,
    canVariableClear,
    onClearVariable,
    selectedVariableProperties,
    selectedVariableTextValues,
    textValuesDisabled = false,
    variablesType: controlledVariablesType,
    onVariablesTypeChange,
    variableElements = VARIABLES_ELEMENTS,
    showHighlight = true,
    showArrayInspector = true,
    pluginEntries = [],
    showTextValues = true,
    clearLabel,
    onOpenWebApiExplorer,
    emptyPickerText
}) => {
    const layout = useVoltLayout();
    const isTouch = IsTouchLayout(layout);
    const isPhone = IsPhoneLayout(layout);
    const [mobilePane, setMobilePane] = useState<'list' | 'detail'>('list');
    const storeVariablesType = useWiredCreatorToolsUiStore((s) => s.variablesType);
    const setStoreVariablesType = useWiredCreatorToolsUiStore((s) => s.setVariablesType);
    const isControlled = controlledVariablesType !== undefined && !!onVariablesTypeChange;
    const variablesType = isControlled ? controlledVariablesType : storeVariablesType;
    const setVariablesType = isControlled ? onVariablesTypeChange : setStoreVariablesType;
    const isVariableHighlightActive = useWiredCreatorToolsUiStore((s) => s.isVariableHighlightActive);
    const setIsVariableHighlightActive = useWiredCreatorToolsUiStore((s) => s.setIsVariableHighlightActive);

    if (isTouch) {
        const activePane = isPhone && selectedVariableDefinition ? mobilePane : 'list';
        const showList = !isPhone || activePane === 'list';
        const showDetail = !isPhone || activePane === 'detail';

        const actionButtons = (
            <div className="volt-wt-variables__actions">
                {showHighlight && (
                    <WiredMenuButton
                        disabled={!canVariableHighlight}
                        title={localizeWithFallback('wiredmenu.variable_overview.highlight_holders.tooltip', 'Highlight all users/furni inside the room that are holding this variable')}
                        x={0}
                        y={0}
                        onClick={() => setIsVariableHighlightActive((value) => !value)}
                    >
                        {isVariableHighlightActive
                            ? localizeWithFallback('wiredmenu.variable_overview.unhighlight_holders', 'Undo')
                            : localizeWithFallback('wiredmenu.variable_overview.highlight_holders', 'Highlight')}
                    </WiredMenuButton>
                )}
                <WiredMenuButton
                    disabled={!variableManageCanOpen}
                    title={localizeWithFallback('wiredmenu.variable_overview.manage.tooltip', 'Manage all users who are holding this variable')}
                    x={0}
                    y={0}
                    onClick={onOpenManagePanel}
                >
                    Manage
                </WiredMenuButton>
                {showArrayInspector && arrayInspectorCanOpen && (
                    <WiredMenuButton x={0} y={0} onClick={onOpenArrayInspector}>
                        Contents
                    </WiredMenuButton>
                )}
                {pluginEntries.map((entry) => (
                    <WiredMenuButton key={entry.id} title={entry.label} x={0} y={0} onClick={entry.onClick}>
                        {entry.label}
                    </WiredMenuButton>
                ))}
                <WiredMenuButton
                    className="volt-wt-icon-btn"
                    danger={true}
                    disabled={!canVariableClear}
                    title={clearLabel ?? localizeWithFallback('wiredmenu.variable_overview.delete_all.title', 'Clear this variable')}
                    x={0}
                    y={0}
                    onClick={onClearVariable}
                >
                    <WiredMenuButtonIcon src={trashIcon} />
                </WiredMenuButton>
            </div>
        );

        return (
            <div className={`volt-wt-tab-root volt-wt-variables ${isPhone ? 'is-phone' : ''}`}>
                {showList && (
                    <div className="volt-wt-variables__master">
                        <div className="volt-wt-variables__type-bar">
                            <WiredMenuPanel className="volt-wt-type-buttons" x={0} y={0}>
                                {variableElements.map((element) => (
                                    <WiredMenuButton
                                        key={element.key}
                                        className={`volt-wt-icon-btn ${variablesType === element.key ? 'is-selected' : ''}`}
                                        disabled={element.disabled}
                                        title={element.label}
                                        x={0}
                                        y={0}
                                        onClick={() => {
                                            setVariablesType(element.key);
                                            setMobilePane('list');
                                        }}
                                    >
                                        <WiredMenuButtonIcon alt={element.label} src={TYPE_ICONS[element.key] ?? element.icon} />
                                    </WiredMenuButton>
                                ))}
                            </WiredMenuPanel>
                            {!!onOpenWebApiExplorer && (
                                <WiredMenuButton className="volt-wt-variables__explorer-btn" x={0} y={0} onClick={onOpenWebApiExplorer}>
                                    {localizeWithFallback('wiredmenu.variables.web_api_explorer', 'Web API explorer')}
                                </WiredMenuButton>
                            )}
                        </div>
                        <WiredMenuTitle x={0} y={0}>
                            Variable picker:
                        </WiredMenuTitle>
                        <WiredMenuTable
                            className="volt-wt-table--picker"
                            columns={PICKER_COLUMNS}
                            emptyText={emptyPickerText || 'Nothing to display'}
                            rowClassName="volt-wired-menu__picker-row volt-wt-picker-row"
                            rows={variablePickerDefinitions.map((variable) => ({
                                key: variable.key,
                                cells: {
                                    name: isPhone ? (
                                        <span className="volt-wt-picker-cell">
                                            <span className="volt-wt-picker-name">{variable.key}</span>
                                            <span aria-hidden="true" className="volt-wt-picker-chevron">
                                                &rsaquo;
                                            </span>
                                        </span>
                                    ) : (
                                        variable.key
                                    )
                                },
                                selected: selectedVariableDefinition?.key === variable.key,
                                onSelect: () => {
                                    onPickVariable(variable.key);
                                    if (isPhone) setMobilePane('detail');
                                }
                            }))}
                            showTitles={false}
                            w={188}
                            x={0}
                            y={0}
                        />
                        {!isPhone && actionButtons}
                    </div>
                )}
                {showDetail && (
                    <div className="volt-wt-variables__detail">
                        {isPhone && (
                            <div className="volt-wt-master-bar">
                                <WiredMenuButton className="volt-wt-back-btn" x={0} y={0} onClick={() => setMobilePane('list')}>
                                    &lsaquo; {localizeWithFallback('generic.back', 'Back')}
                                </WiredMenuButton>
                                <span className="volt-wt-master-bar__title">{selectedVariableDefinition?.key}</span>
                            </div>
                        )}
                        <div className="volt-wt-scroll-area">
                            <div className="volt-wt-section">
                                <WiredMenuTitle x={0} y={0}>
                                    Properties:
                                </WiredMenuTitle>
                                <WiredMenuTable
                                    columns={[
                                        { key: 'property', title: 'Property', factor: 0.52, align: 'left' },
                                        { key: 'value', title: 'Value', factor: 0.48, align: 'left' }
                                    ]}
                                    rows={selectedVariableProperties.map((property) => ({ key: property.key, cells: { property: property.key, value: property.value } }))}
                                    w={256}
                                    x={0}
                                    y={0}
                                />
                            </div>
                            {showTextValues && (
                                <div className="volt-wt-section">
                                    <WiredMenuTitle x={0} y={0}>
                                        Text values:
                                    </WiredMenuTitle>
                                    <WiredMenuTable
                                        columns={[
                                            { key: 'value', title: 'Value', factor: 0.25, align: 'left' },
                                            { key: 'text', title: 'Text', factor: 0.75, align: 'right' }
                                        ]}
                                        disabled={textValuesDisabled}
                                        rows={selectedVariableTextValues.map((entry, index) => ({ key: `${entry.value}-${index}`, cells: { value: entry.value, text: entry.text } }))}
                                        w={256}
                                        x={0}
                                        y={0}
                                    />
                                </div>
                            )}
                        </div>
                        {isPhone && <div className="volt-wt-sticky-bar">{actionButtons}</div>}
                    </div>
                )}
            </div>
        );
    }

    return (
        <>
            <WiredMenuTitle h={19} w={165} x={14} y={18}>
                Variable type:
            </WiredMenuTitle>
            <WiredMenuPanel h={47} w={188} x={14} y={38}>
                {variableElements.map((element, index) => (
                    <WiredMenuButton
                        key={element.key}
                        className={variablesType === element.key ? 'is-selected' : ''}
                        disabled={element.disabled}
                        h={36}
                        title={element.label}
                        w={37}
                        x={5 + index * 47}
                        y={5}
                        onClick={() => setVariablesType(element.key)}
                    >
                        <WiredMenuButtonIcon alt={element.label} box={{ w: 37, h: 37 }} className="volt-wired-menu__type-icon" src={TYPE_ICONS[element.key] ?? element.icon} />
                    </WiredMenuButton>
                ))}
            </WiredMenuPanel>
            <WiredMenuTitle h={19} w={165} x={14} y={94}>
                Variable picker:
            </WiredMenuTitle>
            <WiredMenuTable
                columns={PICKER_COLUMNS}
                emptyText={emptyPickerText || 'Nothing to display'}
                h={219}
                rowClassName="volt-wired-menu__picker-row"
                rows={variablePickerDefinitions.map((variable) => ({
                    key: variable.key,
                    cells: { name: variable.key },
                    selected: selectedVariableDefinition?.key === variable.key,
                    onSelect: () => onPickVariable(variable.key)
                }))}
                showTitles={false}
                w={188}
                x={14}
                y={114}
            />
            {showHighlight && (
                <WiredMenuButton
                    disabled={!canVariableHighlight}
                    h={25}
                    title={localizeWithFallback('wiredmenu.variable_overview.highlight_holders.tooltip', 'Highlight all users/furni inside the room that are holding this variable')}
                    w={73}
                    x={14}
                    y={342}
                    onClick={() => setIsVariableHighlightActive((value) => !value)}
                >
                    {isVariableHighlightActive
                        ? localizeWithFallback('wiredmenu.variable_overview.unhighlight_holders', 'Undo')
                        : localizeWithFallback('wiredmenu.variable_overview.highlight_holders', 'Highlight')}
                </WiredMenuButton>
            )}
            <WiredMenuButton
                disabled={!variableManageCanOpen}
                h={25}
                title={localizeWithFallback('wiredmenu.variable_overview.manage.tooltip', 'Manage all users who are holding this variable')}
                w={73}
                x={95}
                y={342}
                onClick={onOpenManagePanel}
            >
                Manage
            </WiredMenuButton>
            <WiredMenuButton className="volt-wired-menu__icon-button" danger={true} disabled={!canVariableClear} h={25} w={25} x={176} y={342} title={clearLabel ?? localizeWithFallback('wiredmenu.variable_overview.delete_all.title', 'Clear this variable')} onClick={onClearVariable}>
                <WiredMenuButtonIcon src={trashIcon} x={6} y={2} />
            </WiredMenuButton>
            {showArrayInspector && arrayInspectorCanOpen && (
                <WiredMenuButton h={25} w={73} x={14} y={372} onClick={onOpenArrayInspector}>
                    Contents
                </WiredMenuButton>
            )}
            {pluginEntries.map((entry, index) => (
                <WiredMenuButton key={entry.id} h={25} title={entry.label} w={62} x={424 + index * 68} y={12} onClick={entry.onClick}>
                    {entry.label}
                </WiredMenuButton>
            ))}
            {!!onOpenWebApiExplorer && (
                <WiredMenuButton h={25} w={112} x={306} y={12} onClick={onOpenWebApiExplorer}>
                    {localizeWithFallback('wiredmenu.variables.web_api_explorer', 'Web API explorer')}
                </WiredMenuButton>
            )}
            <WiredMenuTitle h={19} w={70} x={230} y={17}>
                Properties:
            </WiredMenuTitle>
            <WiredMenuTable
                columns={[
                    { key: 'property', title: 'Property', factor: 0.52, align: 'left' },
                    { key: 'value', title: 'Value', factor: 0.48, align: 'left' }
                ]}
                h={188}
                rows={selectedVariableProperties.map((property) => ({ key: property.key, cells: { property: property.key, value: property.value } }))}
                w={256}
                x={230}
                y={37}
            />
            {showTextValues && (
                <>
                    <WiredMenuTitle h={19} w={188} x={230} y={233}>
                        Text values:
                    </WiredMenuTitle>
                    <WiredMenuTable
                        columns={[
                            { key: 'value', title: 'Value', factor: 0.2, align: 'left' },
                            { key: 'text', title: 'Text', factor: 0.8, align: 'right' }
                        ]}
                        disabled={textValuesDisabled}
                        h={115}
                        rows={selectedVariableTextValues.map((entry, index) => ({ key: `${entry.value}-${index}`, cells: { value: entry.value, text: entry.text } }))}
                        w={256}
                        x={230}
                        y={253}
                    />
                </>
            )}
        </>
    );
};
