import {
    WiredEnvironmentEvent,
    WiredUICloseEvent,
    WiredUIConfigurationEvent,
    WiredUIInputResultEvent,
    WiredUIOpenConfigurationEvent,
    WiredUIShowEvent,
    WiredUIUpdateResultEvent,
    WiredUIWindowType
} from '@volt/renderer';
import { FC, useEffect } from 'react';
import { isWiredUiDialog, LocalizeText, WiredUiCutsceneWindow, WiredUiKeyboardWindow } from '../../api';
import { DraggableWindow } from '../../common';
import { useMessageEvent, useNotification, useRoom } from '../../hooks';
import { useUserSettingsStore } from '../../state/userSettings';
import { WiredUiEditorView } from './editor/WiredUiEditorView';
import { WiredUiCutsceneView } from './views/WiredUiCutsceneView';
import { WiredUiDialogView } from './views/WiredUiDialogView';
import { WiredUiKeyboardView } from './views/WiredUiKeyboardView';
import { WiredUiSafetyView } from './views/WiredUiSafetyView';
import {
    acknowledgeWiredUiSafety,
    clearWiredUi,
    completeWiredUiInput,
    finishWiredUiSave,
    hideWiredUiWindow,
    openWiredUiEditor,
    requestWiredUiConfiguration,
    sendWiredUiInput,
    setWiredUiEnvironment,
    showWiredUiWindow,
    useWiredUiStore
} from './wiredUiStore';

/** Player-made windows of the Wired UI furni, their editor and the Room safety modal. */
export const WiredUiView: FC<{}> = () => {
    const { roomSession = null } = useRoom();
    const { simpleAlert } = useNotification();
    const shown = useWiredUiStore((state) => state.shown);
    const safety = useWiredUiStore((state) => state.safety);
    const editor = useWiredUiStore((state) => state.editor);
    const keyboardLayout = useUserSettingsStore((state) => state.keyboardLayout);
    const roomId = roomSession?.roomId ?? 0;

    useEffect(() => {
        clearWiredUi();
    }, [roomId]);

    useMessageEvent<WiredEnvironmentEvent>(WiredEnvironmentEvent, (event) => {
        const parser = event.getParser();

        setWiredUiEnvironment(parser.listenedUIInputs, parser.hasCustomInputUI);
    });
    useMessageEvent<WiredUIShowEvent>(WiredUIShowEvent, (event) => showWiredUiWindow(event.getParser().window));
    useMessageEvent<WiredUICloseEvent>(WiredUICloseEvent, (event) => hideWiredUiWindow(event.getParser().furniId));
    useMessageEvent<WiredUIInputResultEvent>(WiredUIInputResultEvent, (event) => {
        const { furniId, requestId, result } = event.getParser();

        completeWiredUiInput(furniId, requestId, result);
    });
    useMessageEvent<WiredUIOpenConfigurationEvent>(WiredUIOpenConfigurationEvent, (event) => requestWiredUiConfiguration(event.getParser().furniId));
    useMessageEvent<WiredUIConfigurationEvent>(WiredUIConfigurationEvent, (event) => openWiredUiEditor(event.getParser().window));
    useMessageEvent<WiredUIUpdateResultEvent>(WiredUIUpdateResultEvent, (event) => {
        const { furniId, errorCode } = event.getParser();

        if (finishWiredUiSave(furniId, errorCode) && errorCode !== 0)
            simpleAlert(LocalizeText(`wired.ui.error.${ errorCode }`), null, null, null, LocalizeText('wiredfurni.error.title'));
    });

    if (!roomSession) return null;

    return (
        <>
            {shown.map(({ window, showId, pendingRequestId }) =>
                isWiredUiDialog(window) ? (
                    <DraggableWindow key={`${ window.furniId }-${ showId }`} handleSelector=".volt-wui-drag" windowName="wired-ui-window" dragStyle={{ filter: 'drop-shadow(2.12px 2.12px 1.5px rgba(0, 0, 0, 0.28))' }}>
                        <WiredUiDialogView window={window} onInput={(inputName) => sendWiredUiInput(window.furniId, inputName)} />
                    </DraggableWindow>
                ) : window.type === WiredUIWindowType.KEYBOARD ? (
                    <WiredUiKeyboardView
                        key={window.furniId}
                        keyboardLayout={keyboardLayout}
                        showId={showId}
                        window={window as WiredUiKeyboardWindow}
                        onInput={(inputName) => sendWiredUiInput(window.furniId, inputName)}
                    />
                ) : window.type === WiredUIWindowType.CUTSCENE ? (
                    <WiredUiCutsceneView
                        key={`${ window.furniId }-${ showId }`}
                        isWaiting={pendingRequestId !== 0}
                        window={window as WiredUiCutsceneWindow}
                        onInput={(inputName) => sendWiredUiInput(window.furniId, inputName)}
                    />
                ) : null
            )}
            {editor && <WiredUiEditorView key={editor.furniId} window={editor} />}
            {safety === 'showing' && <WiredUiSafetyView onAcknowledge={acknowledgeWiredUiSafety} />}
        </>
    );
};
