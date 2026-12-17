import { WiredUIWindowType } from '@volt/renderer';
import { CSSProperties, FC, KeyboardEvent, MouseEvent, ReactNode, useEffect, useRef, useState } from 'react';
import confirmationIcon from '../../../assets/images/wired-ui/dialog-icon-confirmation.png';
import informationIcon from '../../../assets/images/wired-ui/dialog-icon-information.png';
import warningIcon from '../../../assets/images/wired-ui/dialog-icon-warning.png';
import { LocalizeText, RoomChatFormatter, WIRED_UI_FRAME_COLOR, WiredUiDialogWindow, wiredUiInputPrefix, wiredUiText } from '../../../api';
import { useTintedShinyButton } from '../../../common';
import { NativeText } from '../../../common/native-text/NativeText';
import { WiredUiFrame } from './WiredUiFrame';
import { useWiredUiTooltip } from './WiredUiTooltip';

export const WIRED_UI_DIALOG_WIDTH = 360;
export const WIRED_UI_DIALOG_HEIGHT = 254;
const CONTENT_WIDTH = WIRED_UI_DIALOG_WIDTH - 6;
const SINGLE_BUTTON_MIN_WIDTH = 160;
const DOUBLE_BUTTON_WIDTH = Math.floor((CONTENT_WIDTH - 32 - 10) / 2);
const ADD_BUTTON_WIDTH = 26;

const ICONS: Readonly<Record<number, string>> = {
    [WiredUIWindowType.NOTIFICATION]: informationIcon,
    [WiredUIWindowType.WARNING]: warningIcon,
    [WiredUIWindowType.CONFIRMATION]: confirmationIcon
};

export type WiredUiDialogField = 'title' | 'body' | 'primary' | 'secondary';

const MAX_LENGTH: Readonly<Record<WiredUiDialogField, number>> = { title: 80, body: 2000, primary: 40, secondary: 40 };

/** The editor preview: double-click a text to edit it in place. */
export interface WiredUiDialogEditing {
    editable: boolean;
    onChange: (window: WiredUiDialogWindow) => void;
}

interface WiredUiDialogViewProps {
    window: WiredUiDialogWindow;
    onInput?: (inputName: string) => void;
    editing?: WiredUiDialogEditing;
    style?: CSSProperties;
}

const escapeHtml = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Chat markup only applies when it changes the text; plain text is drawn by the native text renderer. */
const DialogBody: FC<{ text: string; isPlaceholder: boolean }> = ({ text, isPlaceholder }) => {
    const html = RoomChatFormatter(text, true);

    if (isPlaceholder || html === escapeHtml(text).replace(/\r\n|\r|\n/g, '<br />'))
        return <NativeText nativeResolution transparent background={0xe9e9e1} leading={2} maxWidth={304} text={text} textStyle="u_regular" />;

    return <div className="volt-wui-body-html" dangerouslySetInnerHTML={{ __html: html }} />;
};

interface DialogButtonProps {
    label: string;
    color: number;
    isColored: boolean;
    isWhiteText: boolean;
    width: number | null;
    maxWidth: number;
    disabled?: boolean;
    onClick?: () => void;
    children?: ReactNode;
    className?: string;
    tooltipProps?: object;
    onDoubleClick?: () => void;
}

const DialogButton: FC<DialogButtonProps> = ({ label, color, isColored, isWhiteText, width, maxWidth, disabled = false, onClick, children, className = '', tooltipProps, onDoubleClick }) => {
    const tinted = useTintedShinyButton(isColored ? color : 0xffffff);
    const skin = isColored
        ? ({
              '--volt-wui-button': tinted.normal ?? 'none',
              '--volt-wui-button-hover': tinted.hover ?? tinted.normal ?? 'none',
              '--volt-wui-button-pressed': tinted.pressed ?? tinted.normal ?? 'none'
          } as CSSProperties)
        : {};
    const sizing: CSSProperties = width === null ? { minWidth: SINGLE_BUTTON_MIN_WIDTH, maxWidth } : { width };

    return (
        <button
            className={`volt-wui-button ${ isColored ? 'is-colored' : '' } ${ className }`}
            disabled={disabled}
            style={{ ...skin, ...sizing }}
            type="button"
            onClick={onClick}
            onDoubleClick={onDoubleClick}
            {...tooltipProps}
        >
            {children ?? <NativeText transparent background={isColored ? color : 0xe6e6e6} overrides={{ color: isWhiteText ? 0xffffff : 0 }} text={label} textStyle={isColored ? 'button_shiny_bold' : 'button_shiny_regular'} />}
        </button>
    );
};

const FieldInput: FC<{ value: string; multiline: boolean; maxLength: number; className: string; onDone: (value: string | null) => void }> = ({ value, multiline, maxLength, className, onDone }) => {
    const ref = useRef<HTMLInputElement & HTMLTextAreaElement>(null);
    const doneRef = useRef(false);

    useEffect(() => {
        ref.current?.focus();
        ref.current?.select();
    }, []);

    const finish = (result: string | null) => {
        if (doneRef.current) return;

        doneRef.current = true;
        onDone(result);
    };

    const onKeyDown = (event: KeyboardEvent) => {
        event.stopPropagation();

        if (event.key === 'Escape') finish(null);
        else if (event.key === 'Enter' && (!multiline || event.ctrlKey)) {
            event.preventDefault();
            finish(ref.current.value);
        }
    };

    const props = { ref, className, defaultValue: value, maxLength, onBlur: () => finish(ref.current?.value ?? value), onKeyDown, onMouseDown: (event: { stopPropagation: () => void }) => event.stopPropagation() };

    return multiline ? <textarea {...props} /> : <input type="text" {...props} />;
};

/** `wired_ui_dialog_xml` (SimpleWiredUIView): the runtime window of a notification, warning or confirmation, also the editor preview. */
export const WiredUiDialogView: FC<WiredUiDialogViewProps> = ({ window, onInput, editing, style }) => {
    const [editingField, setEditingField] = useState<WiredUiDialogField | null>(null);
    const [isSecondaryHovered, setSecondaryHovered] = useState(false);
    const tooltip = useWiredUiTooltip();
    const color = WIRED_UI_FRAME_COLOR[window.type];
    const hasSecondary = window.type === WiredUIWindowType.CONFIRMATION || (window.type === WiredUIWindowType.WARNING && window.secondary !== null);
    const isColored = window.type !== WiredUIWindowType.NOTIFICATION;
    const isWhiteText = window.type === WiredUIWindowType.CONFIRMATION;
    const isEditing = !!editing;
    const canEdit = isEditing && editing.editable;
    const showsAddButton = canEdit && window.type === WiredUIWindowType.WARNING && !hasSecondary;
    const singleMaxWidth = showsAddButton ? CONTENT_WIDTH - 2 * (16 + ADD_BUTTON_WIDTH + 10) : CONTENT_WIDTH - 32;
    const prefix = wiredUiInputPrefix(window);
    const title = wiredUiText(window.title, 'title', window.type);
    const primary = wiredUiText(window.primary, 'primary', window.type);
    
    const secondary = wiredUiText(window.type === WiredUIWindowType.NOTIFICATION ? '' : (window.secondary ?? ''), 'secondary', window.type);
    const isBodyPlaceholder = isEditing && !window.body.length;
    const body = isBodyPlaceholder ? LocalizeText('wired.ui.editor.empty_body') : window.body;
    const rawValue = (field: WiredUiDialogField) => {
        if (field === 'secondary') return window.type === WiredUIWindowType.NOTIFICATION ? '' : (window.secondary ?? '');

        return window[field];
    };
    const editTip = canEdit ? LocalizeText('wired.ui.editor.edit') : '';

    const change = (field: WiredUiDialogField, value: string | null) => {
        setEditingField(null);

        if (value === null || !editing) return;

        const defaultLabel = field === 'primary' ? primary : field === 'secondary' ? secondary : null;
        const stored = defaultLabel !== null && !rawValue(field).length && value === defaultLabel ? '' : value;

        editing.onChange({ ...window, [field]: stored } as WiredUiDialogWindow);
    };

    const startEditing = (field: WiredUiDialogField) => {
        if (!canEdit) return;

        tooltip.hide();
        setEditingField(field);
    };

    const setSecondary = (value: string | null) => {
        if (!canEdit || window.type !== WiredUIWindowType.WARNING) return;

        setSecondaryHovered(false);
        editing.onChange({ ...window, secondary: value });
    };

    const buttonField = (field: 'primary' | 'secondary', label: string) =>
        editingField === field ? (
            <span className="volt-wui-button-edit" style={{ '--volt-wui-edit-line': `#${ color.toString(16).padStart(6, '0') }`, color: isWhiteText && field === 'primary' ? '#fff' : '#000' } as CSSProperties}>
                <FieldInput className={`volt-wui-button-input ${ field === 'primary' && isColored ? 'is-bold' : '' }`} maxLength={MAX_LENGTH[field]} multiline={false} value={rawValue(field).length ? rawValue(field) : label} onDone={(value) => change(field, value)} />
            </span>
        ) : undefined;

    const send = (inputName: string) => !isEditing && onInput?.(inputName);

    const buttonTip = (field: 'primary' | 'secondary') => tooltip.bind(canEdit ? `${ prefix }.${ field }` : '');

    return (
        <WiredUiFrame
            caption={LocalizeText('wired.ui.room_source')}
            captionColor={window.type === WiredUIWindowType.WARNING ? 0x000000 : 0xffffff}
            className={`volt-wui-dialog ${ isEditing ? 'is-preview' : '' }`}
            color={color}
            height={WIRED_UI_DIALOG_HEIGHT}
            icon={ICONS[window.type]}
            style={style}
            width={WIRED_UI_DIALOG_WIDTH}
            onClose={() => send('close')}
        >
            <div className="volt-wui-dialog-title" onDoubleClick={() => startEditing('title')} {...tooltip.bind(editTip)}>
                {editingField === 'title' ? (
                    <FieldInput className="volt-wui-field-input is-title" maxLength={MAX_LENGTH.title} multiline={false} value={window.title} onDone={(value) => change('title', value)} />
                ) : (
                    <NativeText nativeResolution transparent background={0xe9e9e1} text={title} textStyle="u_bold" />
                )}
            </div>
            {editingField === 'body' ? (
                <FieldInput className="volt-wui-field-input is-body" maxLength={MAX_LENGTH.body} multiline={true} value={window.body} onDone={(value) => change('body', value)} />
            ) : (
                <div className="volt-wui-dialog-body" onDoubleClick={() => startEditing('body')} {...tooltip.bind(editTip)}>
                    <DialogBody isPlaceholder={isBodyPlaceholder} text={body} />
                </div>
            )}
            <div className="volt-wui-dialog-separator" />
            <div className="volt-wui-dialog-buttons">
                {hasSecondary ? (
                    <>
                        <DialogButton
                            className="is-secondary"
                            color={color}
                            isColored={false}
                            isWhiteText={false}
                            label={secondary}
                            maxWidth={DOUBLE_BUTTON_WIDTH}
                            tooltipProps={{
                                ...buttonTip('secondary'),
                                onMouseEnter: (event: MouseEvent) => {
                                    setSecondaryHovered(true);
                                    buttonTip('secondary').onMouseEnter(event);
                                },
                                onMouseLeave: () => {
                                    setSecondaryHovered(false);
                                    tooltip.hide();
                                }
                            }}
                            width={DOUBLE_BUTTON_WIDTH}
                            onClick={() => send('secondary')}
                            onDoubleClick={() => startEditing('secondary')}
                        >
                            {buttonField('secondary', secondary)}
                        </DialogButton>
                        {canEdit && window.type === WiredUIWindowType.WARNING && isSecondaryHovered && editingField !== 'secondary' && (
                            <button
                                aria-label={LocalizeText('wired.ui.editor.remove_button')}
                                className="volt-wui-remove-button"
                                type="button"
                                onClick={() => setSecondary(null)}
                                onMouseEnter={(event) => {
                                    setSecondaryHovered(true);
                                    tooltip.bind(LocalizeText('wired.ui.editor.remove_button')).onMouseEnter(event);
                                }}
                                onMouseLeave={() => {
                                    setSecondaryHovered(false);
                                    tooltip.hide();
                                }}
                            />
                        )}
                        <DialogButton
                            className="is-primary"
                            color={color}
                            isColored={isColored}
                            isWhiteText={isWhiteText}
                            label={primary}
                            maxWidth={DOUBLE_BUTTON_WIDTH}
                            tooltipProps={buttonTip('primary')}
                            width={DOUBLE_BUTTON_WIDTH}
                            onClick={() => send('primary')}
                            onDoubleClick={() => startEditing('primary')}
                        >
                            {buttonField('primary', primary)}
                        </DialogButton>
                    </>
                ) : (
                    <>
                        {showsAddButton && (
                            <button className="volt-wui-add-button volt-native-button" type="button" onClick={() => setSecondary('')} {...tooltip.bind(LocalizeText('wired.ui.editor.add_button'))}>
                                +
                            </button>
                        )}
                        <DialogButton
                            className="is-single"
                            color={color}
                            isColored={isColored}
                            isWhiteText={isWhiteText}
                            label={primary}
                            maxWidth={singleMaxWidth}
                            tooltipProps={buttonTip('primary')}
                            width={null}
                            onClick={() => send('primary')}
                            onDoubleClick={() => startEditing('primary')}
                        >
                            {buttonField('primary', primary)}
                        </DialogButton>
                    </>
                )}
            </div>
            {tooltip.view}
        </WiredUiFrame>
    );
};
