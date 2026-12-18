import { MouseEvent, useCallback, useState } from 'react';
import { createPortal } from 'react-dom';
import { NativeText } from '../../../common/native-text/NativeText';

interface TooltipState {
    text: string;
    x: number;
    y: number;
}

export interface WiredUiTooltipHandlers {
    onMouseEnter: (event: MouseEvent) => void;
    onMouseMove: (event: MouseEvent) => void;
    onMouseLeave: () => void;
}

/** A Habbo tooltip under the mouse. `bind(text)` gives the mouse handlers for one element; an empty text shows none. */
export const useWiredUiTooltip = () => {
    const [tooltip, setTooltip] = useState<TooltipState | null>(null);

    const bind = useCallback(
        (text: string): WiredUiTooltipHandlers => ({
            onMouseEnter: (event: MouseEvent) => text && setTooltip({ text, x: event.clientX, y: event.clientY }),
            onMouseMove: (event: MouseEvent) => text && setTooltip({ text, x: event.clientX, y: event.clientY }),
            onMouseLeave: () => setTooltip(null)
        }),
        []
    );

    const hide = useCallback(() => setTooltip(null), []);

    const view = tooltip
        ? createPortal(
              <div className="volt-wui-tooltip" style={{ left: tooltip.x, top: tooltip.y + 20 }}>
                  <NativeText transparent background={0x232323} text={tooltip.text} textStyle="u_tool_tip" />
              </div>,
              document.body
          )
        : null;

    return { bind, hide, view };
};
