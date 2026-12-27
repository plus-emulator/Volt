import { FC, ReactNode, useLayoutEffect, useRef, useState } from 'react';
import { IsTouchLayout, useVoltLayout } from '../../../../api/touch';
import { useThemeLookActive } from '../../../../plugins/useThemeLookActive';
import { DraggableWindow, useTintedFrame } from '../../../../common';
import { NativeText } from '../../../../common/native-text/NativeText';
import { SubpixelText } from '../../../../common/native-text/SubpixelText';
import { WiredMenuLabel } from '../../../../common/native-text/WiredMenuLabel';
import { getThemeImage } from '../../../../plugins/themeImages';

const FRAME_WIDTH = 300;
const FRAME_HEIGHT = 165;
const BODY_WIDTH = 288;
const TEXT_LEFT = 16;
const OK_LEFT = 195;
const TEXT_HEIGHT = 72;
const IMAGE_GAP = 12;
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
    /** A new value brings the open dialog to the front. */
    activation?: unknown;
    /** A picture left of the message. It shows, and widens the window, once `onLoad` has given it a size. */
    image?: { url: string; size: { width: number; height: number } | null; onLoad: (image: HTMLImageElement) => void } | null;
}

// habbo_window_confirm_xml (HabboWindowManagerCom): 300x165 frame, text at (16,14) 253x72, underlined cancel link at (20,102) and
// a thick OK button at (196,98). The header close button answers as cancel. Not modal; opened centred.
export const NativeConfirmView: FC<NativeConfirmViewProps> = ({ title, message, confirmText, cancelText, onConfirm, onCancel, danger = false, children = null, stayOnTop = false, activation, image = null }) => {
    const themed = useThemeLookActive();
    const touch = IsTouchLayout(useVoltLayout());
    const fluid = themed || touch;
    const frameRef = useRef<HTMLElement>(null);
    const [growth, setGrowth] = useState(0);
    // Volt draws its own red title bar; a theme frame base is coloured instead (NotificationCenterView.css).
    const themeDangerFrame = useTintedFrame(danger && getThemeImage('window.frame.base') ? DANGER_TITLE_COLOR : null);

    const imageSpace = image?.size ? image.size.width + IMAGE_GAP : 0;

    // The window is centred at its layout height (165) and a longer text only grows it downwards.
    useLayoutEffect(() => {
        setGrowth(fluid ? 0 : Math.max(0, (frameRef.current?.offsetHeight ?? FRAME_HEIGHT) - FRAME_HEIGHT));
    }, [fluid, message]);

    return (
        <DraggableWindow activation={activation} windowName="confirm" touchPresentation="dialog" dragStyle={{ filter: 'drop-shadow(2.828px 2.828px 2px rgba(0, 0, 0, 0.349))' }} handleSelector=".volt-card-header-shell" offsetTop={growth / 2} stayOnTop={stayOnTop}>
            <section ref={frameRef} aria-label={title} className={`volt-alert volt-card-shell volt-card-frame-3 volt-native-confirm ${fluid ? 'is-fluid' : ''} ${danger ? 'is-danger' : ''}`} data-volt-part="window" role="dialog" style={fluid || !imageSpace ? themeDangerFrame : { ...themeDangerFrame, width: FRAME_WIDTH + imageSpace }}>
                <div className="volt-card-header-shell" data-volt-part="window-header">
                    {fluid ? (
                        <span className="volt-card-title" data-volt-part="window-title">{title}</span>
                    ) : (
                        <WiredMenuLabel align="center" className="volt-native-confirm-title" color={0xffffff} text={title} textStyle="u_frame_title" width={286 + imageSpace} />
                    )}
                    <button aria-label={cancelText} className="volt-card-close-button" data-volt-part="window-close" type="button" onClick={onCancel} />
                </div>
                <div className="volt-native-confirm-body" data-volt-part="window-content" style={fluid || !imageSpace ? undefined : { width: BODY_WIDTH + imageSpace }}>
                    {image && (
                        <img
                            alt=""
                            className="volt-native-confirm-image"
                            draggable={false}
                            src={image.url}
                            style={image.size ? { ...image.size, marginTop: fluid ? undefined : Math.trunc((TEXT_HEIGHT - image.size.height) / 2) } : { display: 'none' }}
                            onLoad={(event) => image.onLoad(event.currentTarget)}
                        />
                    )}
                    <div className="volt-native-confirm-text" style={fluid || !imageSpace ? undefined : { marginLeft: TEXT_LEFT + imageSpace }}>
                        {fluid ? message : <NativeText nativeResolution transparent background={0xe9e9e1} maxWidth={253} text={message} textStyle="u_regular" />}
                        {children}
                    </div>
                    <button className="volt-native-link volt-native-confirm-cancel" type="button" onClick={onCancel}>
                        {fluid ? cancelText : <SubpixelText underline align="center" background={0xe9e9e1} text={cancelText} textStyle="u_regular" width={100} />}
                    </button>
                    <button className={fluid ? (danger ? 'habbo-btn-danger' : 'habbo-btn-primary') : 'volt-native-button is-thick volt-native-confirm-ok'} style={fluid || !imageSpace ? undefined : { left: OK_LEFT + imageSpace }} type="button" onClick={onConfirm}>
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
