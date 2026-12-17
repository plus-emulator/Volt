import { FC, useEffect, useMemo, useState } from 'react';
import { LocalizeText, WiredFurniType } from '../../../../api';
import inputRemoveIcon from '../../../../assets/images/wired-ui/input-remove.png';
import { useNotification, useWired } from '../../../../hooks';
import { WiredUiSources } from '../common/WiredUiSources';
import { WiredBaseView } from '../WiredBaseView';
import { WiredButtonRow } from '../WiredButtonRow';
import { WiredMiniIconButton } from '../WiredFurniPickButton';
import { WiredHierarchicalDropdown, WiredHierarchicalOption } from '../WiredHierarchicalDropdown';
import { WiredSection } from '../WiredSection';

const MAX_INPUTS = 10;
const WIDTH_MULTIPLIER = 1.2;
const CONTEXT_UI_INPUTS = 10;
const KEYBOARD_SPECIAL_INPUTS = ['key_left', 'key_right', 'key_up', 'key_down', 'key_space', 'key_enter'];

// The other keys come first in name order, then the special keys in their fixed order.
const compareKeyboardInputs = (a: WiredHierarchicalOption, b: WiredHierarchicalOption) => {
    const specialA = KEYBOARD_SPECIAL_INPUTS.indexOf(a.label);
    const specialB = KEYBOARD_SPECIAL_INPUTS.indexOf(b.label);

    if (specialA >= 0 || specialB >= 0) {
        if (specialA < 0) return -1;
        if (specialB < 0) return 1;

        return specialA - specialB;
    }

    return a.label < b.label ? -1 : a.label > b.label ? 1 : 0;
};

/** Splits each input name on "." into a tree; a leaf keeps the full name as its value. */
const buildInputOptions = (inputs: string[]): WiredHierarchicalOption[] => {
    const roots: WiredHierarchicalOption[] = [];

    for (const input of inputs) {
        const parts = input.split('.');
        let level = roots;

        parts.forEach((part, index) => {
            const isLeaf = index === parts.length - 1;
            let option = level.find((entry) => entry.label === part);

            if (!option) {
                option = { label: part, value: isLeaf ? input : null, children: [] };
                level.push(option);
            }

            level = option.children;
        });
    }

    roots.find((option) => option.label === 'keyboard')?.children.sort(compareKeyboardInputs);

    return roots;
};

const readRows = (stringParam: string) => {
    const saved = stringParam.length ? stringParam.split('\t').slice(0, MAX_INPUTS) : [];

    return saved.length ? saved : [''];
};

/** An empty row or a repeated input is refused; no rows at all is allowed. */
const isValidSelection = (rows: string[]) => {
    if (!rows.join('\t').length) return true;

    return rows.every((row, index) => row.length > 0 && rows.indexOf(row) === index);
};

/** `wf_trg_ui_input`: text = the chosen input names joined by TAB, 1 to 10 rows, no ints. */
export const WiredTriggerUiInputView: FC<{}> = () => {
    const { trigger = null, setIntParams = null, setStringParam = null } = useWired();
    const { simpleAlert = null } = useNotification();
    const [rows, setRows] = useState<string[]>(['']);

    useEffect(() => {
        if (trigger) setRows(readRows(trigger.stringData ?? ''));
    }, [trigger]);

    const options = useMemo(() => {
        const context = trigger?.contexts?.find((entry) => entry.type === CONTEXT_UI_INPUTS);

        return buildInputOptions(context?.type === CONTEXT_UI_INPUTS ? context.inputs : []);
    }, [trigger]);

    const selectRow = (index: number, value: string) => setRows((current) => current.map((row, rowIndex) => (rowIndex === index ? value : row)));
    const removeRow = (index: number) => setRows((current) => (current.length > 1 ? current.filter((_, rowIndex) => rowIndex !== index) : current));
    const addRow = () => setRows((current) => (current.length < MAX_INPUTS ? [...current, ''] : current));

    const validate = () => {
        if (isValidSelection(rows)) return true;

        simpleAlert?.(LocalizeText('wired.ui.input.invalid_selection'), null, null, null, LocalizeText('wiredfurni.error.title'));

        return false;
    };

    const save = () => {
        setIntParams([]);
        setStringParam(rows.join('\t'));
    };

    return (
        <WiredBaseView wiredType="trigger" hasSpecialInput={true} nativeLayout={true} requiresFurni={WiredFurniType.STUFF_SELECTION_OPTION_BY_ID} showSelection={false}
            widthMultiplier={WIDTH_MULTIPLIER} advancedAlwaysVisible={true} validate={validate} save={save} footer={<WiredUiSources />}>
            <WiredSection title={LocalizeText('wired.ui.input.title')}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                    {rows.map((row, index) => (
                        <div key={index} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <div style={{ flex: 1, minWidth: 0 }}>
                                <WiredHierarchicalDropdown caption={LocalizeText('wired.ui.input.select')} options={options} value={row.length ? row : null}
                                    onChange={(value) => selectRow(index, value)} />
                            </div>
                            <WiredMiniIconButton icon={inputRemoveIcon} label={LocalizeText('wired.ui.input.remove')} disabled={rows.length <= 1} onClick={() => removeRow(index)} />
                        </div>
                    ))}
                    {rows.length < MAX_INPUTS && <WiredButtonRow buttons={[{ id: 'add-input', label: LocalizeText('wired.ui.input.add'), onClick: addRow }]} />}
                </div>
            </WiredSection>
        </WiredBaseView>
    );
};
