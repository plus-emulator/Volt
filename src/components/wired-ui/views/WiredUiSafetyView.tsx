import { FC, useEffect, useState } from 'react';
import { LocalizeText, localizeWiredUiLines } from '../../../api';
import { useTintedFrame } from '../../../common';
import { NativeText } from '../../../common/native-text/NativeText';
import { WiredMenuLabel } from '../../../common/native-text/WiredMenuLabel';
import { NativeModalView } from '../../notification-center/views/native/NativeModalView';

const WIDTH = 382;
const COUNTDOWN_SECONDS = 5;
const FRAME_COLOR = 0xd43d59;
const WARNING_KEYS = { title: 'wired.ui.safety.title', message: 'wired.ui.safety.message', note: 'wired.ui.safety.session', ready: 'wired.ui.safety.acknowledge', countdown: 'wired.ui.safety.countdown' };
const IGNORE_KEYS = { title: 'wired.ui.safety.ignore.title', message: 'wired.ui.safety.ignore.message', note: 'wired.ui.safety.ignore.note', ready: 'wired.ui.safety.ignore.confirm', countdown: 'wired.ui.safety.ignore.countdown' };

/**
 * `wired_ui_safety_warning_xml`: a modal with no close button; the main button waits 5 seconds. With `onCancel` it asks to turn
 * the warning off for good and adds a cancel button below.
 */
export const WiredUiSafetyView: FC<{ onAcknowledge: () => void; onCancel?: () => void }> = ({ onAcknowledge, onCancel }) => {
    const [secondsLeft, setSecondsLeft] = useState(COUNTDOWN_SECONDS);
    const frameStyle = useTintedFrame(FRAME_COLOR);
    const isReady = secondsLeft <= 0;

    useEffect(() => {
        if (isReady) return;

        const timer = globalThis.setTimeout(() => setSecondsLeft((value) => value - 1), 1000);

        return () => globalThis.clearTimeout(timer);
    }, [isReady, secondsLeft]);

    const keys = onCancel ? IGNORE_KEYS : WARNING_KEYS;
    const caption = isReady ? LocalizeText(keys.ready) : LocalizeText(keys.countdown, ['seconds'], [String(secondsLeft)]);

    return (
        <NativeModalView keepOnTop>
            <section aria-label={LocalizeText(keys.title)} className="volt-card-shell volt-card-frame-3 volt-wui-safety" data-volt-part="window" role="alertdialog" style={{ ...frameStyle, width: WIDTH }}>
                <div className="volt-card-header-shell" data-volt-part="window-header">
                    <WiredMenuLabel align="caption" className="volt-wui-safety-title" color={0xffffff} text={LocalizeText(keys.title)} textStyle="u_frame_title" width={WIDTH - 12} />
                </div>
                <div className="volt-wui-safety-body" data-volt-part="window-content">
                    <NativeText nativeResolution transparent background={0xe9e9e1} leading={2} maxWidth={350} text={localizeWiredUiLines(keys.message)} textStyle="u_regular" />
                    <NativeText nativeResolution transparent background={0xe9e9e1} className="volt-wui-safety-note" maxWidth={350} text={LocalizeText(keys.note)} textStyle="u_regular" />
                    <button className="volt-wui-button volt-wui-safety-button" disabled={!isReady} type="button" onClick={() => isReady && onAcknowledge()}>
                        <NativeText transparent background={0xe6e6e6} overrides={{ color: isReady ? 0 : 0x9b9b9b }} text={caption} textStyle="button_shiny_regular" />
                    </button>
                    {onCancel && (
                        <button className="volt-wui-button volt-wui-safety-button volt-wui-safety-cancel" type="button" onClick={onCancel}>
                            <NativeText transparent background={0xe6e6e6} text={LocalizeText('wired.ui.safety.ignore.cancel')} textStyle="button_shiny_regular" />
                        </button>
                    )}
                </div>
            </section>
        </NativeModalView>
    );
};
