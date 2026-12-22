import { FC, useMemo, useRef, useState } from 'react';
import { Column, ColumnProps } from '..';
import { DraggableWindow, DraggableWindowPosition, DraggableWindowProps, publicWindowName } from '../draggable-window';
import { CardResizeHandle } from './CardResizeHandle';
import { NativeFrameShadow } from './NativeFrameShadow';
import { VoltCardContextProvider } from './VoltCardContext';

export interface VoltCardViewProps extends DraggableWindowProps, ColumnProps {
    theme?: string;
    isResizable?: boolean;
    /** Window chrome. Defaults to the plain title bar; pass 3 for the official frame. */
    frameStyle?: number | null;
    /** Official 17px scrollbar skin (default). Pass false for the slim native scrollbar. */
    classicScrollbar?: boolean;
    resizeAxis?: 'both' | 'vertical' | 'horizontal';
    /** Frame 3 only: draw the window shadow with the native client's Canvas2D routine instead of the CSS drop-shadow (kept as the fallback). */
    nativeShadow?: boolean;
}

export const VoltCardView: FC<VoltCardViewProps> = (props) => {
    const {
        theme = 'primary',
        uniqueKey = null,
        handleSelector = '.drag-handler',
        windowPosition = DraggableWindowPosition.CENTER,
        disableDrag = false,
        overflow,
        position = 'relative',
        gap = 0,
        classNames = [],
        isResizable = true,
        frameStyle = null,
        classicScrollbar = true,
        resizeAxis = 'both',
        nativeShadow = false,
        children,
        dragStyle,
        offsetLeft,
        offsetTop,
        initialPosition,
        constrainToViewport,
        unconstrainedPosition,
        onPositionChange,
        touchPresentation,
        windowName,
        activation,
        onDeactivate,
        ...rest
    } = props;
    const elementRef = useRef<HTMLDivElement>(null);
    // null while the native shadow is still being drawn, then whether it was drawn.
    const [isNativeShadowDrawn, setIsNativeShadowDrawn] = useState<boolean | null>(null);

    const isWired =
        classNames.some((name) => name === 'volt-wired' || name.startsWith('volt-wired ')) ||
        (typeof rest.className === 'string' && rest.className.split(/\s+/).includes('volt-wired'));
    const resolvedFrameStyle = isWired ? null : frameStyle;
    const resolvedOverflow = overflow ?? (resolvedFrameStyle === 3 ? 'visible' : 'hidden');
    // An explicit dragStyle filter keeps winning. The CSS shadow is only the fallback for a native shadow that cannot be drawn: it is not shown
    // while the native one is drawn, because a filter that comes and goes right after opening can leave the window unpainted in Safari.
    const hasNativeShadow = nativeShadow && resolvedFrameStyle === 3 && !dragStyle?.filter;
    const isCssShadowOff = hasNativeShadow && isNativeShadowDrawn !== false;

    const getClassNames = useMemo(() => {
        const newClassNames: string[] = [isResizable ? 'resize' : 'resize-none', 'volt-card', 'volt-card-shell', `theme-${theme}`];

        // Frame 0 is the plain title bar, so it needs no class at all.
        if (resolvedFrameStyle) newClassNames.push(`volt-card-frame-${resolvedFrameStyle}`);
        newClassNames.push(classicScrollbar ? 'has-classic-scrollbar' : 'volt-scrollbar-native');
        if (classNames.length) newClassNames.push(...classNames);

        return newClassNames;
    }, [classNames, classicScrollbar, isResizable, resolvedFrameStyle, theme]);

    return (
        <VoltCardContextProvider value={{ theme }}>
            {/* Native Canvas shadowBlur=4 maps to CSS sigma 2, with alpha 0.349. Chrome truncates fractional offsets;
                3px is nearest to native 2.828px. This approximates the measured native shadow, rather than reproducing every edge pixel. */}
            <DraggableWindow
                disableDrag={disableDrag}
                dragStyle={resolvedFrameStyle === 3 && !isCssShadowOff ? { filter: 'drop-shadow(3px 3px 2px rgba(0, 0, 0, 0.349))', ...dragStyle } : dragStyle}
                handleSelector={handleSelector}
                offsetLeft={offsetLeft}
                offsetTop={offsetTop}
                initialPosition={initialPosition}
                constrainToViewport={constrainToViewport}
                unconstrainedPosition={unconstrainedPosition}
                onPositionChange={onPositionChange}
                touchPresentation={touchPresentation}
                uniqueKey={uniqueKey}
                windowPosition={windowPosition}
                activation={activation}
                onDeactivate={onDeactivate}
                namesItsChild
            >
                {hasNativeShadow && <NativeFrameShadow targetRef={elementRef} onReadyChange={setIsNativeShadowDrawn} />}
                <Column classNames={getClassNames} gap={gap} innerRef={elementRef} overflow={resolvedOverflow} position={position} data-volt-part="window" data-volt-window={publicWindowName(windowName, uniqueKey)} {...rest}>
                    {children}
                    {isResizable && resolvedFrameStyle === 3 && <CardResizeHandle uniqueKey={uniqueKey} elementRef={elementRef} resizeAxis={resizeAxis} />}
                </Column>
            </DraggableWindow>
        </VoltCardContextProvider>
    );
};
