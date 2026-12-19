import { CSSProperties, FC, useEffect, useEffectEvent, useMemo, useRef, useState } from 'react';
import keyboardBackground from '../../../assets/images/wired-ui/keyboard-background.png';
import keyboardIcon from '../../../assets/images/wired-ui/dialog-icon-keyboard.png';
import transparencyIcon from '../../../assets/images/wired-ui/dialog-icon-transparency.png';
import {
    hasTextFocus,
    isWiredUiArrowKey,
    LocalizeText,
    WIRED_UI_ARROW_KEYS,
    WIRED_UI_CHAT_KEY,
    wiredUiFrameColor,
    WIRED_UI_KEY_ROWS,
    WIRED_UI_WASD_KEYS,
    wiredUiInputCode,
    WiredUiKeyboardWindow,
    wiredUiKeyForLayout,
    wiredUiKeyInputName,
    wiredUiKeyLabel,
    wiredUiKeyUnits,
    WiredUiPlacedKey
} from '../../../api';
import { DraggableWindow, useTintedShinyButton } from '../../../common';
import { NativeText } from '../../../common/native-text/NativeText';
import { getChatFieldInput } from '../../../plugins/chatField';
import { useWiredUiTooltip, WiredUiTooltipHandlers } from './WiredUiTooltip';
import { WiredUiFrame } from './WiredUiFrame';

const KEY_WIDTH = 34;
const KEY_HEIGHT = 30;
const KEY_STEP = 38;
const ROW_STEP = 34;
const GROUP_GAP = 5;
const MAX_ROW_KEYS = 6;
const RIGHT_MARGIN = 100;
const INITIAL_REPEAT_DELAY = 500;
const REPEAT_INTERVAL = 100;
const PRESSED_COLOR = 0xb8e2fc;
const SELECTED_COLOR = 0x9ed6f2;
const DISABLED_TEXT_COLOR = 0x656565;
/** A locked key (WASD while bound) is the disabled skin under the selected colour. */
const LOCKED_COLOR = SELECTED_COLOR;
const LOCKED_TEXT_COLOR = 0x475860;

interface KeyboardLayout {
    keys: WiredUiPlacedKey[];
    width: number;
    height: number;
}

export const wiredUiKeyboardHasKey = (window: WiredUiKeyboardWindow, code: number) =>
    wiredUiKeyInputName(code) !== null && window.keyCodes.includes(wiredUiInputCode(window, code));

/** KeyboardWiredUIView.layout: digits, then letters (6 a row), then the arrow cross with the WASD cross left of it, then Space and Enter. */
export const layoutWiredUiKeyboard = (window: WiredUiKeyboardWindow): KeyboardLayout => {
    const hasKey = (code: number) => wiredUiKeyboardHasKey(window, code);
    const hasSpace = hasKey(32);
    const hasEnter = hasKey(13);
    const hasArrows = WIRED_UI_ARROW_KEYS.some(hasKey);
    const showsWasd = window.bindWasd && hasArrows;
    const groupWidth = showsWasd ? 236 : 110;
    const digits: number[] = [];
    const letters: number[] = [];

    for (const row of WIRED_UI_KEY_ROWS) {
        for (const code of row) {
            if (!hasKey(code) || (showsWasd && WIRED_UI_WASD_KEYS.includes(code))) continue;
            if (code >= 48 && code <= 57) digits.push(code);
            else if (code >= 65 && code <= 90) letters.push(code);
        }
    }

    const width = Math.max(200, groupWidth + 20, Math.min(MAX_ROW_KEYS, Math.max(digits.length, letters.length)) * KEY_STEP - 4 + 20);
    const keys: WiredUiPlacedKey[] = [];
    const place = (code: number, x: number, y: number, keyWidth: number) => keys.push({ code, x, y, width: keyWidth });
    const placeWrapped = (codes: number[], top: number) => {
        const perRow = Math.max(1, Math.min(MAX_ROW_KEYS, Math.floor((width - 20 + 4) / KEY_STEP)));

        for (let start = 0; start < codes.length; start += perRow) {
            const count = Math.min(perRow, codes.length - start);
            const left = Math.floor((width - (count * KEY_STEP - 4)) / 2);

            for (let index = 0; index < count; index++) place(codes[start + index], left + index * KEY_STEP, top, KEY_WIDTH);

            top += ROW_STEP;
        }

        return top;
    };
    const placeCross = (codes: readonly number[], left: number, top: number) =>
        codes.forEach((code, index) => place(code, left + (index === 0 ? 1 : index - 1) * KEY_STEP, top + (index === 0 ? 0 : ROW_STEP), KEY_WIDTH));

    let y = placeWrapped(digits, 10);

    if (digits.length && letters.length) y += GROUP_GAP;

    y = placeWrapped(letters, y);

    if (hasArrows) {
        if (digits.length || letters.length) y += GROUP_GAP;

        let left = Math.floor((width - groupWidth) / 2);

        if (showsWasd) {
            placeCross(WIRED_UI_WASD_KEYS, left, y);
            left += 126;
        }

        placeCross(WIRED_UI_ARROW_KEYS, left, y);
        y += 68;
    }

    if (hasSpace || hasEnter) {
        if (digits.length || letters.length || hasArrows) y += GROUP_GAP;

        const enterWidth = hasEnter ? KEY_WIDTH * wiredUiKeyUnits(13) : 0;
        const gap = hasSpace && hasEnter ? 4 : 0;
        const spaceWidth = hasSpace ? Math.min(160, width - 20 - enterWidth - gap) : 0;
        const left = Math.floor((width - spaceWidth - gap - enterWidth) / 2);

        if (hasSpace) place(32, left, y, spaceWidth);
        if (hasEnter) place(13, left + spaceWidth + gap, y, enterWidth);

        y += ROW_STEP;
    }

    return { keys, width, height: y + 6 };
};

const ARROW_PATHS: Readonly<Record<number, string>> = {
    37: 'M4 0h1v1h-1zM3 1h2v1h-2zM2 2h8v1h-8zM1 3h9v1h-9zM0 4h10v1h-10zM1 5h9v1h-9zM2 6h8v1h-8zM3 7h2v1h-2zM4 8h1v1h-1z',
    38: 'M4 0h1v1h-1zM3 1h3v1h-3zM2 2h5v1h-5zM1 3h7v1h-7zM0 4h9v1h-9zM2 5h5v1h-5zM2 6h5v1h-5zM2 7h5v1h-5zM2 8h5v1h-5zM2 9h5v1h-5z',
    39: 'M5 0h1v1h-1zM5 1h2v1h-2zM0 2h8v1h-8zM0 3h9v1h-9zM0 4h10v1h-10zM0 5h9v1h-9zM0 6h8v1h-8zM5 7h2v1h-2zM5 8h1v1h-1z',
    40: 'M2 0h5v1h-5zM2 1h5v1h-5zM2 2h5v1h-5zM2 3h5v1h-5zM2 4h5v1h-5zM0 5h9v1h-9zM1 6h7v1h-7zM2 7h5v1h-5zM3 8h3v1h-3zM4 9h1v1h-1z'
};

/** AIR centres the icon with a floor, so an odd free space leaves the extra pixel on the right or bottom. */
export const WiredUiKeyArrow: FC<{ code: number; color?: string; keyWidth?: number }> = ({ code, color = '#000', keyWidth = 34 }) => {
    const isVertical = code === 38 || code === 40;
    const margin = isVertical ? { marginRight: (keyWidth - 9) % 2 } : { marginBottom: 1 };

    return (
        <svg aria-hidden="true" className="volt-wui-key-arrow" style={margin} height={isVertical ? 10 : 9} viewBox={`0 0 ${ isVertical ? 9 : 10 } ${ isVertical ? 10 : 9 }`} width={isVertical ? 9 : 10}>
            <path d={ARROW_PATHS[code]} fill={color} shapeRendering="crispEdges" />
        </svg>
    );
};

interface WiredUiKeyProps {
    label: string;
    code: number;
    width: number;
    pressed?: boolean;
    disabled?: boolean;
    selected?: boolean;
    className?: string;
    style?: CSSProperties;
    onPress?: () => void;
    onRelease?: () => void;
    onClick?: () => void;
    tooltipProps?: WiredUiTooltipHandlers;
}

/** One `key_template` button (34x30, shiny). A pressed or selected key takes the light blue colour. */
export const WiredUiKey: FC<WiredUiKeyProps> = ({ label, code, width, pressed = false, disabled = false, selected = false, className = '', style, onPress, onRelease, onClick, tooltipProps }) => {
    const isLocked = disabled && selected;
    const tinted = useTintedShinyButton(isLocked ? LOCKED_COLOR : selected ? SELECTED_COLOR : PRESSED_COLOR);
    const isColored = pressed || selected;
    const skinImage = isLocked ? tinted.disabled : pressed ? tinted.pressed : tinted.normal;
    const skin = isColored ? ({ '--volt-wui-button': skinImage ?? 'none', '--volt-wui-button-hover': tinted.hover ?? 'none', '--volt-wui-button-pressed': tinted.pressed ?? 'none' } as CSSProperties) : {};
    const textColor = isLocked ? LOCKED_TEXT_COLOR : disabled ? DISABLED_TEXT_COLOR : 0;

    return (
        <button
            className={`volt-wui-button volt-wui-key ${ isColored ? 'is-colored' : '' } ${ pressed ? 'is-pressed' : '' } ${ className }`}
            disabled={disabled}
            style={{ ...style, ...skin, width, height: KEY_HEIGHT }}
            type="button"
            onClick={onClick}
            onMouseDown={(event) => {
                if (event.button !== 0) return;
                event.stopPropagation();
                onPress?.();
            }}
            onMouseLeave={onRelease}
            onMouseUp={onRelease}
            {...tooltipProps}
        >
            {isWiredUiArrowKey(code) ? (
                <WiredUiKeyArrow code={code} color={`#${ textColor.toString(16).padStart(6, '0') }`} keyWidth={width} />
            ) : (
                <NativeText transparent background={isColored ? PRESSED_COLOR : 0xe6e6e6} overrides={{ color: textColor }} text={label} textStyle="button_shiny_regular" />
            )}
        </button>
    );
};

interface HeldKey {
    code: number;
    nextRepeat: number;
    byKeyboard: boolean;
    byMouse: boolean;
}

/** Browser and system shortcuts pass through while the keyboard has focus. */
const isBrowserShortcut = (event: KeyboardEvent) => event.ctrlKey || event.metaKey || event.altKey || (event.keyCode >= 112 && event.keyCode <= 123);

interface WiredUiKeyboardViewProps {
    window: WiredUiKeyboardWindow;
    keyboardLayout: number;
    showId: number;
    onInput: (inputName: string) => void;
}

/** `wired_ui_keyboard_xml` (KeyboardWiredUIView): only the selected keys, real key presses while the window has focus, T moves focus to the chat. */
export const WiredUiKeyboardView: FC<WiredUiKeyboardViewProps> = ({ window: data, keyboardLayout, showId, onInput }) => {
    const layout = useMemo(() => layoutWiredUiKeyboard(data), [data]);
    const [pressedCodes, setPressedCodes] = useState<ReadonlySet<number>>(new Set());
    const [repeatingKey, setRepeatingKey] = useState<HeldKey | null>(null);
    const [isTransparent, setTransparent] = useState(false);
    const focusRef = useRef<HTMLInputElement>(null);
    const heldRef = useRef<HeldKey[]>([]);
    const chatKeyDownRef = useRef(false);
    const tooltip = useWiredUiTooltip();

    const windowWidth = layout.width + 6;
    const windowHeight = layout.height + 53;
    const initialPosition = useMemo(
        () => ({ x: Math.max(0, globalThis.innerWidth - windowWidth - RIGHT_MARGIN), y: Math.round((globalThis.innerHeight - windowHeight) / 2) }),
        [showId, windowWidth, windowHeight]
    );

    const localKeyCode = (code: number) => (data.bindWasd ? wiredUiKeyForLayout(code, keyboardLayout) : code);

    // The newest held key repeats, as in AIR.
    const heldKeysChanged = () => {
        setPressedCodes(new Set(heldRef.current.map((held) => wiredUiInputCode(data, held.code))));
        setRepeatingKey(heldRef.current.at(-1) ?? null);
    };

    const resetHeldKeys = () => {
        heldRef.current = [];
        heldKeysChanged();
    };

    const capturesKeyboard = () => !!focusRef.current && document.activeElement === focusRef.current;

    const captureKeyboard = () => {
        chatKeyDownRef.current = false;
        focusRef.current?.focus({ preventScroll: true });
    };

    const sendKey = (code: number) => {
        const name = wiredUiKeyInputName(wiredUiInputCode(data, code));

        if (name) onInput(name);
    };

    const press = (code: number, byKeyboard: boolean) => {
        if (!wiredUiKeyboardHasKey(data, code)) return;
        if (!byKeyboard) captureKeyboard();

        const held = heldRef.current.find((other) => other.code === code);

        if (held) {
            if (byKeyboard) held.byKeyboard = true;
            else held.byMouse = true;

            return;
        }

        heldRef.current = [...heldRef.current, { code, nextRepeat: performance.now() + INITIAL_REPEAT_DELAY, byKeyboard, byMouse: !byKeyboard }];
        heldKeysChanged();
        sendKey(code);
    };

    const release = (code: number, byKeyboard: boolean) => {
        const held = heldRef.current.find((other) => other.code === code);

        if (!held) return;
        if (byKeyboard) held.byKeyboard = false;
        else held.byMouse = false;
        if (held.byKeyboard || held.byMouse) return;

        heldRef.current = heldRef.current.filter((other) => other !== held);
        heldKeysChanged();
    };

    const hardwareKey = (keyCode: number) => {
        const code = keyCode >= 96 && keyCode <= 105 ? 48 + keyCode - 96 : keyCode;

        return layout.keys.find((key) => localKeyCode(key.code) === code)?.code ?? null;
    };

    const focusChat = () => {
        const chat = getChatFieldInput();

        if (!chat) return;

        const onChatKeyUp = (event: KeyboardEvent) => {
            if (event.key !== 'Enter' && event.key !== 'NumpadEnter') return;

            stop();
            captureKeyboard();
        };
        const stop = () => {
            chat.removeEventListener('keyup', onChatKeyUp);
            chat.removeEventListener('blur', stop);
        };

        chat.addEventListener('keyup', onChatKeyUp);
        chat.addEventListener('blur', stop);
        chat.focus();
    };

    const onShow = useEffectEvent(() => {
        // Never take the keys from a field the player types in. The hidden field of another keyboard window is not one.
        if (!hasTextFocus() || document.activeElement?.classList.contains('volt-wui-keyboard-focus')) captureKeyboard();
        resetHeldKeys();
    });

    const onLayoutChange = useEffectEvent(() => resetHeldKeys());

    const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
        if (!capturesKeyboard() || isBrowserShortcut(event)) return;

        event.preventDefault();
        event.stopImmediatePropagation();

        if (event.keyCode === WIRED_UI_CHAT_KEY) {
            resetHeldKeys();
            chatKeyDownRef.current = true;

            return;
        }

        const code = hardwareKey(event.keyCode);

        if (code !== null) press(code, true);
    });

    const onKeyUp = useEffectEvent((event: KeyboardEvent) => {
        if (event.keyCode === WIRED_UI_CHAT_KEY) {
            const toChat = chatKeyDownRef.current && capturesKeyboard();

            chatKeyDownRef.current = false;

            if (toChat) {
                event.preventDefault();
                event.stopImmediatePropagation();
                focusChat();

                return;
            }
        }

        const code = hardwareKey(event.keyCode);

        if (code !== null) release(code, true);
        if (capturesKeyboard() && !isBrowserShortcut(event)) {
            event.preventDefault();
            event.stopImmediatePropagation();
        }
    });

    const releaseMouseKeys = useEffectEvent(() => [...heldRef.current].reverse().forEach((held) => release(held.code, false)));

    const onWindowBlur = useEffectEvent(() => resetHeldKeys());

    const repeatKey = useEffectEvent((held: HeldKey) => {
        if (!capturesKeyboard()) return resetHeldKeys();

        held.nextRepeat = performance.now() + REPEAT_INTERVAL;
        sendKey(held.code);
    });

    useEffect(() => onShow(), [showId]);

    useEffect(() => onLayoutChange(), [keyboardLayout]);

    useEffect(() => {
        if (!repeatingKey || !data.repeat) return;

        let interval: ReturnType<typeof setInterval> | undefined;
        const timeout = globalThis.setTimeout(() => {
            repeatKey(repeatingKey);
            interval = globalThis.setInterval(() => repeatKey(repeatingKey), REPEAT_INTERVAL);
        }, Math.max(0, repeatingKey.nextRepeat - performance.now()));

        return () => {
            globalThis.clearTimeout(timeout);
            globalThis.clearInterval(interval);
        };
    }, [repeatingKey, data.repeat]);

    useEffect(() => {
        const keyDown = (event: KeyboardEvent) => onKeyDown(event);
        const keyUp = (event: KeyboardEvent) => onKeyUp(event);
        const mouseRelease = () => releaseMouseKeys();
        const blur = () => onWindowBlur();

        globalThis.addEventListener('keydown', keyDown, true);
        globalThis.addEventListener('keyup', keyUp, true);
        globalThis.addEventListener('mouseup', mouseRelease);
        globalThis.addEventListener('blur', blur);
        document.documentElement.addEventListener('mouseleave', mouseRelease);

        return () => {
            globalThis.removeEventListener('keydown', keyDown, true);
            globalThis.removeEventListener('keyup', keyUp, true);
            globalThis.removeEventListener('mouseup', mouseRelease);
            globalThis.removeEventListener('blur', blur);
            document.documentElement.removeEventListener('mouseleave', mouseRelease);
        };
    }, []);

    const transparencyTint = useTintedShinyButton(wiredUiFrameColor(data.type));
    const transparencySkin = { '--volt-wui-button': transparencyTint.normal ?? 'none', '--volt-wui-button-hover': transparencyTint.hover ?? 'none', '--volt-wui-button-pressed': transparencyTint.pressed ?? 'none' } as CSSProperties;

    const transparencyButton = (
        <button
            aria-label={LocalizeText('wired.ui.keyboard.transparency')}
            className="volt-wui-transparency"
            style={transparencySkin}
            type="button"
            onClick={() => setTransparent((value) => !value)}
            onMouseDown={(event) => event.stopPropagation()}
            {...tooltip.bind(LocalizeText('wired.ui.keyboard.transparency'))}
        >
            <img alt="" draggable={false} src={transparencyIcon} />
        </button>
    );

    return (
        <DraggableWindow key={showId} handleSelector=".volt-wui-drag" initialPosition={initialPosition} windowName="wired-ui-keyboard" dragStyle={{ filter: 'drop-shadow(2.12px 2.12px 1.5px rgba(0, 0, 0, 0.28))' }}>
            <div
                className="volt-wui-keyboard-shell"
                style={{ opacity: isTransparent ? 0.3 : 1 }}
                onMouseDownCapture={(event) => {
                    // The browser moves focus to the clicked element after mousedown, which would take it from the hidden field.
                    event.preventDefault();
                    captureKeyboard();
                }}
            >
                <WiredUiFrame
                    caption={data.title.length ? data.title : LocalizeText('wired.ui.default.title.3')}
                    captionColor={0xffffff}
                    className="volt-wui-keyboard"
                    closeSlot={transparencyButton}
                    color={wiredUiFrameColor(data.type)}
                    height={windowHeight}
                    icon={keyboardIcon}
                    width={windowWidth}
                >
                    <div aria-hidden="true" className="volt-wui-keyboard-background" style={{ backgroundImage: `url("${ keyboardBackground }")` }} />
                    <input ref={focusRef} aria-label={LocalizeText('wired.ui.default.title.3')} className="volt-wui-keyboard-focus" maxLength={1} readOnly tabIndex={-1} onBlur={resetHeldKeys} />
                    {layout.keys.map((key) => (
                        <WiredUiKey
                            key={key.code}
                            code={key.code}
                            disabled={!wiredUiKeyboardHasKey(data, key.code)}
                            label={wiredUiKeyLabel(localKeyCode(key.code))}
                            pressed={pressedCodes.has(wiredUiInputCode(data, key.code))}
                            style={{ position: 'absolute', left: key.x, top: key.y }}
                            width={key.width}
                            onPress={() => press(key.code, false)}
                            onRelease={() => release(key.code, false)}
                        />
                    ))}
                </WiredUiFrame>
                {tooltip.view}
            </div>
        </DraggableWindow>
    );
};
