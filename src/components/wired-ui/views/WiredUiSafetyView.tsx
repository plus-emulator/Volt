import { FC, useEffect, useState } from 'react';
import { LocalizeText, localizeWiredUiLines } from '../../../api';
import { useTintedFrame } from '../../../common';
import { NativeText } from '../../../common/native-text/NativeText';
import { WiredMenuLabel } from '../../../common/native-text/WiredMenuLabel';
import { NativeModalView } from '../../notification-center/views/native/NativeModalView';

const WIDTH = 382;
const COUNTDOWN_SECONDS = 5;
const FRAME_COLOR = 0xd43d59;

/** `wired_ui_safety_warning_xml`: a modal with no close button; "I understand" waits 5 seconds. */
export const WiredUiSafetyView: FC<{ onAcknowledge: () => void }> = ({ onAcknowledge }) => {
    const [secondsLeft, setSecondsLeft] = useState(COUNTDOWN_SECONDS);
    const frameStyle = useTintedFrame(FRAME_COLOR);
    const isReady = secondsLeft <= 0;

    useEffect(() => {
        if (isReady) return;

        const timer = globalThis.setTimeout(() => setSecondsLeft((value) => value - 1), 1000);

        return () => globalThis.clearTimeout(timer);
    }, [isReady, secondsLeft]);

    const caption = isReady ? LocalizeText('wired.ui.safety.acknowledge') : LocalizeText('wired.ui.safety.countdown', ['seconds'], [String(secondsLeft)]);

    return (
        <NativeModalView keepOnTop>
            <section aria-label={LocalizeText('wired.ui.safety.title')} className="volt-card-shell volt-card-frame-3 volt-wui-safety" data-volt-part="window" role="alertdialog" style={{ ...frameStyle, width: WIDTH }}>
                <div className="volt-card-header-shell" data-volt-part="window-header">
                    <WiredMenuLabel align="caption" className="volt-wui-safety-title" color={0xffffff} text={LocalizeText('wired.ui.safety.title')} textStyle="u_frame_title" width={WIDTH - 12} />
                </div>
                <div className="volt-wui-safety-body" data-volt-part="window-content">
                    <NativeText nativeResolution transparent background={0xe9e9e1} leading={2} maxWidth={350} text={localizeWiredUiLines('wired.ui.safety.message')} textStyle="u_regular" />
                    <NativeText nativeResolution transparent background={0xe9e9e1} className="volt-wui-safety-note" maxWidth={350} text={LocalizeText('wired.ui.safety.session')} textStyle="u_regular" />
                    <button className="volt-wui-button volt-wui-safety-button" disabled={!isReady} type="button" onClick={() => isReady && onAcknowledge()}>
                        <NativeText transparent background={0xe6e6e6} overrides={{ color: isReady ? 0 : 0x9b9b9b }} text={caption} textStyle="button_shiny_regular" />
                    </button>
                </div>
            </section>
        </NativeModalView>
    );
};
