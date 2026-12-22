import { WiredUIWindow, WiredUIWindowType } from '@volt/renderer';
import { FC, ReactNode, useRef, useState } from 'react';
import { isWiredUiDialog, IsTouchLayout, LocalizeText, useVoltLayout, WIRED_UI_CHAT_KEY, WiredUiCutsceneWindow, WiredUiKeyboardWindow } from '../../../api';
import { VoltCardHeaderView, VoltCardView } from '../../../common';
import { NativeCenteredField } from '../../../common/native-text/NativeCenteredField';
import { NativeText } from '../../../common/native-text/NativeText';
import { usePictureText } from '../../../common/native-text/usePictureText';
import { WiredMenuLabel } from '../../../common/native-text/WiredMenuLabel';
import { WiredUiDialogView } from '../views/WiredUiDialogView';
import { closeWiredUiEditor, saveWiredUiEditor } from '../wiredUiStore';
import { WiredUiCutsceneEditor } from './WiredUiCutsceneEditor';
import { WiredUiSectionTitle, WiredUiSoftText, WiredUiTextInput } from './WiredUiEditorText';
import { WiredUiKeyboardEditor } from './WiredUiKeyboardEditor';

/** The Window Group allows `[a-z0-9_]` only: a space becomes `_` and letters become lower case while typing. */
const normalizeWindowGroup = (value: string) =>
    value
        .replace(/[^a-zA-Z_0-9 ]/g, '')
        .split(' ')
        .join('_')
        .toLowerCase()
        .slice(0, 64);

const CollapsibleSection: FC<{ title: string; children: ReactNode }> = ({ title, children }) => {
    const [isOpen, setOpen] = useState(false);

    return (
        <div className={`volt-wui-editor-section is-collapsible ${ isOpen ? 'is-open' : '' }`}>
            <button className="volt-wui-editor-section-header" type="button" onClick={() => setOpen((value) => !value)}>
                <WiredUiSectionTitle text={title} />
                <span aria-hidden="true" className="volt-wui-editor-chevron" />
            </button>
            {isOpen && <div className="volt-wui-editor-section-body">{children}</div>}
        </div>
    );
};

/** The editor shows 1 to 20 option rows; a cutscene has no Window Group. */
const editableWindow = (stored: WiredUIWindow): WiredUIWindow => {
    if (stored.type === WiredUIWindowType.KEYBOARD) return { ...stored, keyCodes: stored.keyCodes.filter((code) => code !== WIRED_UI_CHAT_KEY) };
    if (stored.type !== WiredUIWindowType.CUTSCENE) return stored;

    const options = stored.options.slice(0, 20);

    return { ...stored, group: '', options: options.length ? options : [{ id: '', text: '' }] };
};

/** WiredUIConfigurationView: "Window Editor" with the live preview, the collapsed "Window Group" and Ready / Cancel. */
export const WiredUiEditorView: FC<{ window: WiredUIWindow }> = ({ window: stored }) => {
    const [window, setShownWindow] = useState<WiredUIWindow>(() => editableWindow(stored));
    const latest = useRef(window);
    const isKeyboard = window.type === WiredUIWindowType.KEYBOARD;
    const isTouch = IsTouchLayout(useVoltLayout());
    const isCutscene = window.type === WiredUIWindowType.CUTSCENE;
    // The keyboard and cutscene editors fit the screen and scroll when it is too low.
    const fitsScreen = isKeyboard || isCutscene;
    const width = fitsScreen ? Math.min(isKeyboard ? 460 : 580, globalThis.innerWidth - 24) : 400;
    const innerWidth = width - 16;
    const drawsText = usePictureText();
    const caption = LocalizeText(`wired.ui.configuration.title.${ window.type }`);

    const setWindow = (next: WiredUIWindow) => {
        latest.current = next;
        setShownWindow(next);
    };

    // Blur first: an open in-place edit commits on blur, like AIR's finishEditing before readContents.
    const save = () => {
        (document.activeElement as HTMLElement | null)?.blur();
        saveWiredUiEditor(latest.current);
    };

    return (
        <VoltCardView frameStyle={3} className="volt-wui-editor" isResizable={false} style={{ width }} uniqueKey="wired-ui-editor" windowName="wired-ui-editor">
            <VoltCardHeaderView headerText={drawsText ? '' : caption} onCloseClick={closeWiredUiEditor}>
                {drawsText && <WiredMenuLabel align="caption" className="volt-wui-editor-caption" color={0xffffff} text={caption} textStyle="u_frame_title" width={width} />}
            </VoltCardHeaderView>
            <div className="volt-wui-editor-content">
                <div className="volt-wui-editor-scroll" style={fitsScreen ? { maxHeight: Math.max(160, globalThis.innerHeight - 80) } : undefined}>
                    {isCutscene ? (
                        <div className="volt-wui-editor-section">
                            <WiredUiCutsceneEditor width={innerWidth} window={window as WiredUiCutsceneWindow} onChange={setWindow} />
                        </div>
                    ) : (
                        <>
                            <div className="volt-wui-editor-section">
                                <WiredUiSectionTitle text={LocalizeText('wired.ui.editor.title')} />
                                <div className="volt-wui-editor-description">
                                    <WiredUiSoftText
                                        text={LocalizeText(isKeyboard ? 'wired.ui.keyboard.editor.description' : isTouch ? 'wired.ui.editor.description.touch' : 'wired.ui.editor.description')}
                                        width={innerWidth}
                                    />
                                </div>
                                {isWiredUiDialog(window) && (
                                    <div className="volt-wui-editor-preview">
                                        <WiredUiDialogView editing={{ editable: true, onChange: setWindow }} window={window} />
                                    </div>
                                )}
                                {isKeyboard && <WiredUiKeyboardEditor width={innerWidth} window={window as WiredUiKeyboardWindow} onChange={setWindow} />}
                            </div>
                            <CollapsibleSection title={LocalizeText('wired.ui.window_id')}>
                                <WiredUiSoftText text={LocalizeText('wired.ui.window_id.description')} width={innerWidth} />
                                <WiredUiTextInput
                                    aria-label={LocalizeText('wired.ui.window_id')}
                                    maxLength={64}
                                    value={window.group}
                                    onChange={(event) => setWindow({ ...window, group: normalizeWindowGroup(event.target.value) })}
                                />
                            </CollapsibleSection>
                        </>
                    )}
                </div>
                <div className="volt-wui-editor-footer">
                    <button className="volt-wui-button volt-wui-editor-button" type="button" onClick={save}>
                        <NativeCenteredField>
                            <NativeText transparent truncateWidth background={0xe6e6e6} text={LocalizeText('wiredfurni.ready')} textStyle="button_shiny_regular" />
                        </NativeCenteredField>
                    </button>
                    <button className="volt-wui-button volt-wui-editor-button" type="button" onClick={closeWiredUiEditor}>
                        <NativeCenteredField>
                            <NativeText transparent truncateWidth background={0xe6e6e6} text={LocalizeText('cancel')} textStyle="button_shiny_regular" />
                        </NativeCenteredField>
                    </button>
                </div>
            </div>
        </VoltCardView>
    );
};
