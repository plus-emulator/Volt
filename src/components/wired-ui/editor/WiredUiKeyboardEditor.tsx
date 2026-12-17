import { FC } from 'react';
import {
    LocalizeText,
    WIRED_UI_CHAT_KEY,
    WIRED_UI_KEY_ROWS,
    WIRED_UI_WASD_KEYS,
    wiredUiArrowFor,
    WiredUiKeyboardWindow,
    wiredUiKeyInputName,
    wiredUiKeyLabel,
    wiredUiKeyUnits
} from '../../../api';
import { NativeText } from '../../../common/native-text/NativeText';
import { WiredUiKey } from '../views/WiredUiKeyboardView';
import { useWiredUiTooltip } from '../views/WiredUiTooltip';
import { WiredUiSoftText } from './WiredUiEditorText';

const LAYOUT_UNITS = 11.75;
const ARROWS_OFFSET = 8.5;
const ROW_OFFSETS = [0, 0.5, 0.75, 1.25, 2.5];
const ROW_STEP = 34;

interface PlacedKey {
    code: number;
    x: number;
    y: number;
    width: number;
}

/** KeyboardWiredUIEditorPreset.resizeToWidth: a staggered keyboard with the arrow cross under Enter. */
const placeKeys = (width: number, top: number): PlacedKey[] => {
    const unit = Math.min(36, Math.floor((width + 4) / LAYOUT_UNITS));
    const left = Math.floor((width - Math.round(LAYOUT_UNITS * unit) + 4) / 2);
    const keys: PlacedKey[] = [];

    WIRED_UI_KEY_ROWS.forEach((row, rowIndex) => {
        let x = left + Math.round(ROW_OFFSETS[rowIndex] * unit);
        const y = top + rowIndex * ROW_STEP;

        for (const code of row) {
            if (code >= 37 && code <= 40) continue;

            const keyWidth = Math.round(wiredUiKeyUnits(code) * unit) - 4;

            keys.push({ code, x, y, width: keyWidth });
            x += keyWidth + 4;
        }
    });

    const arrowsLeft = left + Math.round(ARROWS_OFFSET * unit);
    const arrowsTop = top + 102;

    keys.push(
        { code: 38, x: arrowsLeft + unit, y: arrowsTop, width: unit - 4 },
        { code: 37, x: arrowsLeft, y: arrowsTop + ROW_STEP, width: unit - 4 },
        { code: 40, x: arrowsLeft + unit, y: arrowsTop + ROW_STEP, width: unit - 4 },
        { code: 39, x: arrowsLeft + 2 * unit, y: arrowsTop + ROW_STEP, width: unit - 4 }
    );

    return keys;
};

const KEYS_TOP = 34;
const KEYS_HEIGHT = WIRED_UI_KEY_ROWS.length * ROW_STEP - 4;

const CheckboxOption: FC<{ label: string; note: string; checked: boolean; width: number; onChange: (checked: boolean) => void }> = ({ label, note, checked, width, onChange }) => (
    <label className="volt-wui-checkbox-option">
        <input checked={checked} className="volt-wui-checkbox" type="checkbox" onChange={(event) => onChange(event.target.checked)} />
        <NativeText nativeResolution transparent background={0xe9e9e1} text={label} textStyle="u_regular" />
        <span className="volt-wui-checkbox-note">
            <WiredUiSoftText text={note} width={width - 26} />
        </span>
    </label>
);

/** The keyboard editor: a title, an on-screen keyboard to pick keys (T is reserved for the chat), and the WASD and repeat options. */
export const WiredUiKeyboardEditor: FC<{ window: WiredUiKeyboardWindow; width: number; onChange: (window: WiredUiKeyboardWindow) => void }> = ({ window, width, onChange }) => {
    const tooltip = useWiredUiTooltip();
    const keys = placeKeys(width, KEYS_TOP);
    const inputCode = (code: number) => (window.bindWasd ? wiredUiArrowFor(code) : code);

    const toggle = (code: number) => {
        if (code === WIRED_UI_CHAT_KEY || (window.bindWasd && WIRED_UI_WASD_KEYS.includes(code))) return;

        const keyCodes = window.keyCodes.includes(code) ? window.keyCodes.filter((other) => other !== code) : [...window.keyCodes, code];

        onChange({ ...window, keyCodes });
    };

    return (
        <div className="volt-wui-keyboard-editor" style={{ width }}>
            <label className="volt-wui-named-input">
                <NativeText nativeResolution transparent background={0xe9e9e1} text={LocalizeText('wired.ui.title')} textStyle="u_regular" />
                <input className="volt-wui-text-input" maxLength={80} type="text" value={window.title} onChange={(event) => onChange({ ...window, title: event.target.value })} />
            </label>
            <div className="volt-wui-keyboard-editor-keys" style={{ height: KEYS_HEIGHT }}>
                {keys.map((key) => {
                    const code = inputCode(key.code);
                    const isChatKey = key.code === WIRED_UI_CHAT_KEY;
                    const tip = isChatKey ? LocalizeText('wired.ui.keyboard.chat_shortcut') : `keyboard.${ wiredUiKeyInputName(code) }`;

                    return (
                        <span key={key.code} className="volt-wui-keyboard-editor-slot" style={{ left: key.x, top: key.y - KEYS_TOP }} {...tooltip.bind(tip)}>
                            <WiredUiKey
                                code={key.code}
                                disabled={isChatKey || code !== key.code}
                                label={wiredUiKeyLabel(key.code)}
                                selected={!isChatKey && window.keyCodes.includes(code)}
                                width={key.width}
                                onClick={() => toggle(key.code)}
                            />
                        </span>
                    );
                })}
            </div>
            <CheckboxOption
                checked={window.bindWasd}
                label={LocalizeText('wired.ui.keyboard.bind_wasd')}
                note={LocalizeText('wired.ui.keyboard.bind_wasd.note')}
                width={width}
                onChange={(bindWasd) => onChange({ ...window, bindWasd })}
            />
            <CheckboxOption
                checked={window.repeat}
                label={LocalizeText('wired.ui.keyboard.repeat_trigger')}
                note={LocalizeText('wired.ui.keyboard.repeat_trigger.note')}
                width={width}
                onChange={(repeat) => onChange({ ...window, repeat })}
            />
            {tooltip.view}
        </div>
    );
};
