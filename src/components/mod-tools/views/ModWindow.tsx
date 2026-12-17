import { FC, ReactNode } from 'react';
import { IsTouchLayout, useVoltLayout } from '../../../api';
import { VoltCardHeaderView, VoltCardView } from '../../../common';
import { ModWindowType } from '../../../hooks';
import { useModWindowMove } from '../native/NativeWindowShell';
import { useThemeLookActive } from '../../../plugins/useThemeLookActive';
import '../../../css/mod-tools/ModWindow.css';

// The original XML positions every control in pixels. Keep that layout for desktop AIR only.
export const useFluidModWindow = () => {
    const themed = useThemeLookActive();
    const layout = useVoltLayout();

    return themed || IsTouchLayout(layout);
};

interface ModWindowProps {
    title: string;
    type?: ModWindowType;
    windowKey?: string;
    x?: number;
    y?: number;
    width?: number;
    height?: number;
    onClose: () => void;
    children: ReactNode;
}

export const ModWindow: FC<ModWindowProps> = ({ title, type, windowKey, x, y, width = 400, height, onClose, children }) => {
    const onPositionChange = useModWindowMove(type, windowKey);

    return (
        <VoltCardView
            className="mod-window"
            classicScrollbar={false}
            constrainToViewport
            frameStyle={3}
            initialPosition={type ? { x, y } : undefined}
            isResizable={!!height}
            style={{ width, height }}
            touchPresentation={type ? 'auto' : 'dialog'}
            windowName={type ? 'mod-tools' : 'mod-tools-alert'}
            onPositionChange={type ? onPositionChange : undefined}
        >
            <VoltCardHeaderView headerText={title} onCloseClick={onClose} />
            <div className="mod-body">{children}</div>
        </VoltCardView>
    );
};

interface ModSelectProps {
    label: string;
    items: string[];
    selected: number;
    disabled?: boolean;
    onSelect: (index: number) => void;
}

export const ModSelect: FC<ModSelectProps> = ({ label, items, selected, disabled, onSelect }) => (
    <select aria-label={label} disabled={disabled || !items.length} value={selected} onChange={(event) => onSelect(Number(event.target.value))}>
        <option disabled value={-1}>{label}</option>
        {items.map((item, index) => <option key={index} value={index}>{item}</option>)}
    </select>
);
