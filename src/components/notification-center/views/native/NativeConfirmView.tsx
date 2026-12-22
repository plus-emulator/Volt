import { FC, ReactNode, useLayoutEffect, useRef, useState } from 'react';
import { IsTouchLayout, useVoltLayout } from '../../../../api/touch';
import { useThemeLookActive } from '../../../../plugins/useThemeLookActive';
import { DraggableWindow, useTintedFrame } from '../../../../common';
import { NativeText } from '../../../../common/native-text/NativeText';
import { SubpixelText } from '../../../../common/native-text/SubpixelText';
import { WiredMenuLabel } from '../../../../common/native-text/WiredMenuLabel';
import { getThemeImage } from '../../../../plugins/themeImages';

const FRAME_HEIGHT = 165;
const DANGER_TITLE_COLOR = 0xd43d59;

export interface NativeConfirmViewProps {
    title: string;
    message: string;
    confirmText: string;
    cancelText: string;
    onConfirm: () => void;
    onCancel: () => void;
    danger?: boolean;
    /** Drawn below the message, for example the text field of a question. */
    children?: ReactNode;
    /** Keeps the dialog above the other windows, also after a click on one of them. */
    stayOnTop?: boolean;
}

// habbo_window_confirm_xml (HabboWindowManagerCom): 300x165 frame, text at (16,14) 253x72, underlined cancel link at (20,102) and
// a thick OK button at (196,98). The header close button answers as cancel. Not modal; opened centred.
export const NativeConfirmView: FC<NativeConfirmViewProps> = ({ title, message, confirmText, cancelText, onConfirm, onCancel, danger = false, children = null, stayOnTop = false }) => {
    const themed = useThemeLookActive();
    const touch = IsTouchLayout(useVoltLayout());
    const fluid = themed || touch;
    const frameRef = useRef<HTMLElement>(null);
    const [growth, setGrowth] = useState(0);
    // Volt draws its own red title bar; a theme frame base is coloured instead (NotificationCenterView.css).
    const themeDangerFrame = useTintedFrame(danger && getThemeImage('window.frame.base') ? DANGER_TITLE_COLOR : null);

    // The window is centred at its layout height (165) and a longer text only grows it downwards.
    useLayoutEffect(() => {
        setGrowth(fluid ? 0 : Math.max(0, (frameRef.current?.offsetHeight ?? FRAME_HEIGHT) - FRAME_HEIGHT));
    }, [fluid, message]);

    return (
        <DraggableWindow windowName="confirm" touchPresentation="dialog" dragStyle={{ filter: 'drop-shadow(2.828px 2.828px 2px rgba(0, 0, 0, 0.349))' }} handleSelector=".volt-card-header-shell" offsetTop={growth / 2} stayOnTop={stayOnTop}>
            <section ref={frameRef} aria-label={title} className={`volt-alert volt-card-shell volt-card-frame-3 volt-native-confirm ${fluid ? 'is-fluid' : ''} ${danger ? 'is-danger' : ''}`} data-volt-part="window" role="dialog" style={themeDangerFrame}>
                <div className="volt-card-header-shell" data-volt-part="window-header">
                    {fluid ? (
                        <span className="volt-card-title" data-volt-part="window-title">{title}</span>
                    ) : (
                        <WiredMenuLabel align="center" className="volt-native-confirm-title" color={0xffffff} text={title} textStyle="u_frame_title" width={286} />
                    )}
                    <button aria-label={cancelText} className="volt-card-close-button" data-volt-part="window-close" type="button" onClick={onCancel} />
                </div>
                <div className="volt-native-confirm-body" data-volt-part="window-content">
                    <div className="volt-native-confirm-text">
                        {fluid ? message : <NativeText nativeResolution transparent background={0xe9e9e1} maxWidth={253} text={message} textStyle="u_regular" />}
                        {children}
                    </div>
                    <button className="volt-native-link volt-native-confirm-cancel" type="button" onClick={onCancel}>
                        {fluid ? cancelText : <SubpixelText underline align="center" background={0xe9e9e1} text={cancelText} textStyle="u_regular" width={100} />}
                    </button>
                    <button className={fluid ? (danger ? 'habbo-btn-danger' : 'habbo-btn-primary') : 'volt-native-button is-thick volt-native-confirm-ok'} type="button" onClick={onConfirm}>
                        {fluid ? (
                            confirmText
                        ) : (
                            <NativeText background={0xffffff} style={{ mixBlendMode: 'multiply' }} text={confirmText} textStyle="button_shiny_bold" />
                        )}
                    </button>
                </div>
            </section>
        </DraggableWindow>
    );
};
