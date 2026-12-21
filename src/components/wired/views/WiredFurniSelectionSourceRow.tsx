import { FC, ReactNode } from 'react';
import { FaChevronLeft, FaChevronRight, FaMousePointer } from 'react-icons/fa';
import { LocalizeText } from '../../../api';
import { Button, Text } from '../../../common';
import { WiredSourceOption, WiredSourceRow, WiredSourceRowFence } from './WiredSourcesSelector';
import { useWiredNative } from './WiredNativeContext';
import { WiredSection } from './WiredSection';
import { WiredFurniPickButton } from './WiredFurniPickButton';

interface WiredFurniSelectionSourceRowProps {
    title: string;
    titleIsLiteral?: boolean;
    options: WiredSourceOption[];
    value: number;
    selectionKind: 'primary' | 'secondary';
    selectionActive: boolean;
    selectionCount: number;
    selectionLimit: number;
    selectionEnabledValues: number[];
    showSelectionToggle?: boolean;
    /** Greys only the source row; the title and the pick toggle stay as they are. */
    rowDisabled?: boolean;
    headerContent?: ReactNode;
    /** Only the source row, for a section its owner draws (AIR ValueOrVariablePopupPreset.attachInputSource L156-181). */
    bare?: boolean;
    onChange: (value: number) => void;
    onSelectionActivate?: () => void;
}

export const WiredFurniSelectionSourceRow: FC<WiredFurniSelectionSourceRowProps> = (props) => {
    const {
        title = '',
        titleIsLiteral = false,
        options = [],
        value = 0,
        selectionKind = 'primary',
        selectionActive = false,
        selectionCount = 0,
        selectionLimit = 0,
        selectionEnabledValues = [],
        showSelectionToggle = true,
        rowDisabled = false,
        headerContent = null,
        bare = false,
        onChange = null,
        onSelectionActivate = null
    } = props;
    const native = useWiredNative();
    const currentIndex = Math.max(
        0,
        options.findIndex((option) => option.value === value)
    );
    const currentOption = options[currentIndex] ?? options[0];
    const canActivateSelection = !!onSelectionActivate && selectionEnabledValues.includes(currentOption?.value);
    const shouldShowCount = selectionEnabledValues.includes(currentOption?.value);
    const countText = selectionLimit ? `[${selectionCount}/${selectionLimit}]` : `[${selectionCount}]`;
    const labelText = currentOption ? LocalizeText(currentOption.label) : '';
    const displayText = shouldShowCount ? `${labelText} ${countText}` : labelText;
    const resolvedTitle = titleIsLiteral ? title : LocalizeText(title);

    const cycleValue = (direction: -1 | 1) => {
        if (!options.length || !onChange) return;

        const nextIndex = (currentIndex + direction + options.length) % options.length;

        onChange(options[nextIndex].value);
    };

    const holderRow = /^wiredfurni\.params\.sources\.(global|context)$/.test(currentOption?.label ?? '');

    if (native && bare) return <WiredSourceRow label={displayText} disabled={holderRow} onPrevious={() => cycleValue(-1)} onNext={() => cycleValue(1)} />;

    if (native) return <WiredSection title={resolvedTitle} headerOptionsRight={<>
        {headerContent}
        {showSelectionToggle && shouldShowCount && <WiredFurniPickButton kind={selectionKind} active={selectionActive} disabled={!canActivateSelection} onClick={() => onSelectionActivate?.()} />}
    </>}>
        {/* AIR InputSourceControlPreset.updateUI: only a room/context holder disables the arrows (isButtonsDisabled); a single furni/user option still cycles. */}
        <WiredSourceRowFence disabled={rowDisabled}>
            <WiredSourceRow label={displayText} disabled={holderRow} onPrevious={() => cycleValue(-1)} onNext={() => cycleValue(1)} />
        </WiredSourceRowFence>
    </WiredSection>;

    return (
        <div className="volt-wired__source-row">
            {!bare && <div className="flex items-center justify-between gap-2">
                <Text>{resolvedTitle}</Text>
                {headerContent}
                {showSelectionToggle && (
                    <button
                        type="button"
                        className={`volt-wired__selection-toggle volt-wired__selection-toggle--${selectionKind} ${selectionActive ? 'is-active' : ''}`}
                        disabled={!canActivateSelection}
                        onClick={() => onSelectionActivate && onSelectionActivate()}
                    >
                        <FaMousePointer />
                    </button>
                )}
            </div>}
            <div className="flex items-center gap-1">
                <Button variant="primary" classNames={['volt-wired__picker-button']} className="px-2 py-1" disabled={holderRow} onClick={() => cycleValue(-1)}>
                    <FaChevronLeft />
                </Button>
                <div className="flex min-w-0 flex-1 items-center justify-center volt-wired__picker-label">
                    <Text small className="text-center">
                        {displayText}
                    </Text>
                </div>
                <Button variant="primary" classNames={['volt-wired__picker-button']} className="px-2 py-1" disabled={holderRow} onClick={() => cycleValue(1)}>
                    <FaChevronRight />
                </Button>
            </div>
        </div>
    );
};
