import { createContext, FC, useContext, useLayoutEffect, useRef, useState } from 'react';
import { VoltCardHeaderView, VoltCardView } from '../../../common';
import { GroupText, GroupWindowTitle } from './GroupNativeLayout';

export interface GroupAlert {
    title: string;
    message: string;
}

/** Lets the step views raise the window manager's plain alert owned by the group window. */
export const GroupAlertContext = createContext<(alert: GroupAlert) => void>(() => undefined);

export const useGroupAlert = () => useContext(GroupAlertContext);

const TEXT_HEIGHT = 57;
const LINE_HEIGHT = 13.4;

/** An auto size text window is int(textHeight + 4) high; the drawn text rounds up. */
const textWindowHeight = (drawnHeight: number) => Math.max(TEXT_HEIGHT, Math.floor(Math.round((drawnHeight - 4) / LINE_HEIGHT) * LINE_HEIGHT + 4));

// habbo_window_alert_xml: 278x141 frame, text (27,14 210x57) and a thick Ok in the 215px button list at (26,81),
// both below the frame's 25px top margin and inside its 6px side margins. A longer text only grows the window downwards.
export const GroupNativeAlertView: FC<{ alert: GroupAlert; onClose: () => void }> = ({ alert, onClose }) => {
    const textRef = useRef<HTMLDivElement>(null);
    const [height, setHeight] = useState(TEXT_HEIGHT);

    useLayoutEffect(() => {
        const text = textRef.current;
        const measure = () => setHeight(textWindowHeight(text.offsetHeight));
        const observer = new ResizeObserver(measure);

        measure();
        observer.observe(text);

        return () => observer.disconnect();
    }, []);

    return (
        <VoltCardView
            aria-label={alert.title}
            className="volt-group-alert"
            frameStyle={3}
            isResizable={false}
            offsetTop={(height - TEXT_HEIGHT) / 2}
            role="alertdialog"
            uniqueKey="group-alert"
        >
            <VoltCardHeaderView headerText="" onCloseClick={onClose} />
            <GroupWindowTitle title={alert.title} width={278} />
            <div style={{ height }}>
                <div ref={textRef}>
                    <GroupText className="is-static" text={alert.message} wrap width={210} x={0} y={0} />
                </div>
            </div>
            <button autoFocus className="volt-group-native__button volt-group-alert__ok" type="button" onClick={onClose}>
                <GroupText blend="multiply" className="is-static" text="Ok" textStyle="u_bold" x={0} y={0} />
            </button>
        </VoltCardView>
    );
};
