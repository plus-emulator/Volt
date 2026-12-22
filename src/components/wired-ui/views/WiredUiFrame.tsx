import { CSSProperties, FC, MouseEvent, ReactNode } from 'react';
import frameDialogBase from '../../../assets/images/habbo-skin/slices/frame-ubuntu-dialog-base.png';
import { useTintedSkin } from '../../../common';
import { WiredMenuLabel } from '../../../common/native-text/WiredMenuLabel';

/** Only the 47px title bar of `frame_dialog` takes the window colour. */
const TITLE_ROWS = 47;

interface WiredUiFrameProps {
    color: number;
    icon: string;
    caption: string;
    captionColor: number;
    width: number;
    height: number;
    /** Replaces the close button, like the keyboard's transparency toggle. */
    closeSlot?: ReactNode;
    onClose?: () => void;
    className?: string;
    style?: CSSProperties;
    children: ReactNode;
}

/**
 * Frame style 8 (`habbo_window_layout_frame_dialog`): a coloured title bar with a round icon tab, caption at (72,22), close at (width - 28, 22)
 * and the content area at (3,50).
 */
export const WiredUiFrame: FC<WiredUiFrameProps> = ({ color, icon, caption, captionColor, width, height, closeSlot, onClose, className = '', style, children }) => {
    const skin = useTintedSkin(frameDialogBase, color, TITLE_ROWS);
    const stopDrag = (event: MouseEvent) => event.stopPropagation();

    return (
        <section className={`volt-wui-frame ${ className }`} data-volt-part="window" role="dialog" aria-label={caption} style={{ '--volt-wui-color': `#${ color.toString(16).padStart(6, '0') }`, width, height, ...style } as CSSProperties}>
            <div aria-hidden="true" className="volt-wui-frame-skin" style={{ borderImageSource: skin ?? 'none' }} />
            <div className="volt-wui-frame-titlebar volt-wui-drag" data-volt-part="window-header" />
            <img alt="" className="volt-wui-frame-icon" draggable={false} src={icon} />
            <WiredMenuLabel className="volt-wui-frame-caption" color={captionColor} text={caption} textStyle="u_frame_title" />
            {closeSlot ?? (onClose && <button aria-label="close" className="volt-wui-frame-close" type="button" onClick={onClose} onMouseDown={stopDrag} />)}
            <div className="volt-wui-frame-content" style={{ width: width - 6, height: height - 53 }}>
                {children}
            </div>
        </section>
    );
};
