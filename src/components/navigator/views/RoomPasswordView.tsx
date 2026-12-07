import { ChangeEvent, CSSProperties, FC, KeyboardEvent, SyntheticEvent, useLayoutEffect, useRef } from 'react';
import { LocalizeText } from '../../../api';
import { VoltCardHeaderView, VoltCardView } from '../../../common';
import { AirSkinButton } from '../../../common/air/AirSkinButton';
import { NativeFontStyle } from '../../../common/native-text/NativeFont';
import { NativeText } from '../../../common/native-text/NativeText';

// passwd_input_xml colours: the frame body and the button container.
const BODY_COLOR = 0xe9e9e1;
const BUTTONS_COLOR = 0xeaece8;
const TEXT: Partial<NativeFontStyle> = { sharpness: 0, thickness: 0, kerning: false };

interface FieldProps {
    text: string;
    x: number;
    y: number;
    width?: number;
    height?: number;
    bold?: boolean;
}

/** A text window of the layout at its rectangle; the TextField clips the rows below height - 2. */
const Field: FC<FieldProps> = ({ text, x, y, width, height, bold = false }) => {
    const style: CSSProperties = { left: x, top: y, width, height: height === undefined ? undefined : height - 2 };

    return (
        <div className="volt-room-password__text" style={style}>
            <NativeText background={BODY_COLOR} maxWidth={width} overrides={TEXT} text={text} textStyle={bold ? 'u_bold' : 'u_regular'} />
        </div>
    );
};

interface RoomPasswordViewProps {
    roomName: string;
    retry: boolean;
    password: string;
    setPassword: (password: string) => void;
    onTry: () => void;
    onClose: () => void;
}

/** GuestRoomPasswordInput: the passwd_input_xml window. The field shows one * per character like a display_as_password TextField. */
export const RoomPasswordView: FC<RoomPasswordViewProps> = ({ roomName, retry, password, setPassword, onTry, onClose }) => {
    const inputRef = useRef<HTMLInputElement>(null);
    const selection = useRef({ start: 0, end: 0 });
    const caret = useRef<number | null>(null);

    const keepSelection = (event: SyntheticEvent<HTMLInputElement>) => {
        const input = event.currentTarget;
        selection.current = { start: input.selectionStart ?? 0, end: input.selectionEnd ?? 0 };
    };

    // The shown text is all *, so the edit is rebuilt from the selection before it and the caret after it.
    const change = (event: ChangeEvent<HTMLInputElement>) => {
        const shown = event.target.value;
        const after = event.target.selectionStart ?? shown.length;
        const from = Math.min(selection.current.start, after);
        const removed = password.length - shown.length + (after - from);

        setPassword(password.slice(0, from) + shown.slice(from, after) + password.slice(from + removed));
        caret.current = after;
        selection.current = { start: after, end: after };
    };

    useLayoutEffect(() => {
        if (caret.current === null || !inputRef.current) return;
        inputRef.current.setSelectionRange(caret.current, caret.current);
        caret.current = null;
    }, [password]);

    const keyDown = (event: KeyboardEvent<HTMLInputElement>) => {
        keepSelection(event);
        if (event.key === 'Enter') onTry();
    };

    return (
        <VoltCardView
            className="volt-room-password"
            frameStyle={3}
            isResizable={false}
            nativeShadow
            uniqueKey="room-password"
            windowName="navigator-door-state"
        >
            <VoltCardHeaderView headerText={LocalizeText('navigator.password.title')} onCloseClick={onClose} />
            <div className="volt-room-password__content">
                <Field bold height={16} text={roomName} width={176} x={10} y={16} />
                <Field height={68} text={LocalizeText(retry ? 'navigator.password.retryinfo' : 'navigator.password.info')} width={205} x={10} y={35} />
                <Field height={21} text={LocalizeText('navigator.password.enter')} width={97} x={10} y={107} />
                <input
                    ref={inputRef}
                    aria-label={LocalizeText('navigator.password.enter')}
                    autoCapitalize="off"
                    autoComplete="off"
                    autoCorrect="off"
                    autoFocus
                    className="volt-room-password__input"
                    name="password_input"
                    spellCheck={false}
                    type="text"
                    value={'*'.repeat(password.length)}
                    onChange={change}
                    onKeyDown={keyDown}
                    onSelect={keepSelection}
                />
                <div className="volt-room-password__buttons">
                    <button className="volt-room-password__cancel" name="cancel_region" type="button" onClick={onClose}>
                        <NativeText
                            background={BUTTONS_COLOR}
                            overrides={{ ...TEXT, underline: true }}
                            text={LocalizeText('generic.cancel')}
                            textStyle="u_regular"
                        />
                    </button>
                    <AirSkinButton
                        caption={LocalizeText('navigator.password.button.try')}
                        className="volt-room-password__try"
                        height={28}
                        kind="shiny"
                        name="try"
                        onClick={onTry}
                    />
                </div>
            </div>
        </VoltCardView>
    );
};
