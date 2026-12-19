/*
 * The board in the room, laid out like AIR 47 variable_leaderboard_panel (VariableLeaderboardView): 460x400 for 250px of rows, widened to
 * the columns (never below 250) and as high as the page size. Coordinates below are the layout's; the right and bottom parts follow the size.
 */
import { IVariableLeaderboardDescriptor, IVariableLeaderboardRow } from '@volt/renderer';
import { FC, useState } from 'react';
import { localizeWithFallback } from '../../../../api';
import {
    IVariableLeaderboardTimeLabels,
    VARIABLE_LEADERBOARD_PAGE_SIZES,
    variableLeaderboardColumnPixelWidth
} from '../../../../api/wired/WiredVariableLeaderboard';
import { AirSkinButton } from '../../../../common/air/AirSkinButton';
import { NativeText } from '../../../../common/native-text/NativeText';
import { LeaderboardText, VARIABLE_LEADERBOARD_RANK_WIDTH, VariableLeaderboardRowView } from './VariableLeaderboardRowView';

const ROW_HEIGHT = 25;

const MIN_WIDTH = 250;
// The window around the rows list: 460 - 440 and 400 - 250.
const CHROME_WIDTH = 20;
const CHROME_HEIGHT = 150;
const CHOICE_HEIGHT = 22;

export type VariableLeaderboardBody = 'loading' | 'rows' | 'empty';

interface VariableLeaderboardPanelViewProps {
    descriptor: IVariableLeaderboardDescriptor;
    selectedVariableId: string | null;
    body: VariableLeaderboardBody;
    rows: IVariableLeaderboardRow[];
    page: number;
    pageCount: number;
    canPrevious: boolean;
    canNext: boolean;
    now: number;
    labels: IVariableLeaderboardTimeLabels;
    onPrevious?: () => void;
    onNext?: () => void;
    onSelect?: (variableId: string) => void;
}

export const VariableLeaderboardPanelView: FC<VariableLeaderboardPanelViewProps> = ({
    descriptor,
    selectedVariableId,
    body,
    rows,
    page,
    pageCount,
    canPrevious,
    canNext,
    now,
    labels,
    onPrevious,
    onNext,
    onSelect
}) => {
    const [choicesOpen, setChoicesOpen] = useState(false);
    const { columns, choices } = descriptor;
    const widths = columns.map((column) => variableLeaderboardColumnPixelWidth(column.width));
    const width = Math.max(MIN_WIDTH, VARIABLE_LEADERBOARD_RANK_WIDTH + widths.reduce((sum, value) => sum + value, 0) + CHROME_WIDTH);
    const pageSize = VARIABLE_LEADERBOARD_PAGE_SIZES[descriptor.pageSizeOption] ?? VARIABLE_LEADERBOARD_PAGE_SIZES[0];
    const height = pageSize * ROW_HEIGHT + CHROME_HEIGHT;
    const listWidth = width - CHROME_WIDTH;
    const hasChoices = choices.length > 1;
    const selectedChoice = choices.find((choice) => choice.variableId === selectedVariableId);
    const title = hasChoices && selectedChoice ? `${descriptor.title}: ${selectedChoice.displayName}` : descriptor.title;
    const bodyText =
        body === 'loading'
            ? localizeWithFallback('wiredfurni.variable_leaderboard.loading', 'Loading...')
            : localizeWithFallback('wiredfurni.variable_leaderboard.no_entries', 'No entries');
    const pageText = localizeWithFallback('wiredfurni.variable_leaderboard.page', 'Page %page% / %pages%')
        .replace('%page%', `${page}`)
        .replace('%pages%', `${pageCount}`);
    let headerX = VARIABLE_LEADERBOARD_RANK_WIDTH;

    return (
        <div className="volt-variable-leaderboard" data-testid="variable-leaderboard" style={{ width, height }}>
            <div className="volt-variable-leaderboard__border" />
            <div className="volt-variable-leaderboard__background" />
            <div className="volt-variable-leaderboard__content" />
            <LeaderboardText text={title} x={16} y={10} width={width - 50} size={17} bold color={0xffffff} background={0x252525} />
            {hasChoices && (
                <button
                    aria-label={title}
                    className="volt-variable-leaderboard__choice-toggle"
                    style={{ left: width - 31 }}
                    type="button"
                    onClick={() => setChoicesOpen((open) => !open)}
                />
            )}
            {descriptor.description && (
                <LeaderboardText text={descriptor.description} x={16} y={36} width={width - 32} size={11} color={0xcfcfcf} background={0x252525} />
            )}
            <div className="volt-variable-leaderboard__bar" style={{ top: 63, width: listWidth, height: 27 }}>
                <div className="volt-variable-leaderboard__bar-foot" />
                <div className="volt-variable-leaderboard__bar-face" />
                <LeaderboardText text="#" x={0} y={5} width={VARIABLE_LEADERBOARD_RANK_WIDTH} bold center color={0x202020} background={0xc8c8c8} />
                {columns.map((column, index) => {
                    const x = headerX;

                    headerX += widths[index];

                    return (
                        <LeaderboardText
                            key={index}
                            text={column.label}
                            x={x}
                            y={5}
                            width={widths[index]}
                            bold
                            center={index > 0}
                            color={0x202020}
                            background={0xc8c8c8}
                        />
                    );
                })}
            </div>
            {body === 'rows' ? (
                <div className="volt-variable-leaderboard__rows" style={{ width: listWidth, height: pageSize * ROW_HEIGHT }}>
                    {rows.map((row, index) => (
                        <VariableLeaderboardRowView
                            key={`${row.rank}-${row.userId}`}
                            row={row}
                            alternate={index % 2 === 1}
                            columns={columns}
                            widths={widths}
                            now={now}
                            labels={labels}
                        />
                    ))}
                </div>
            ) : (
                <LeaderboardText text={bodyText} x={10} y={92} width={listWidth} size={13} bold center color={0xdddddd} background={0x252525} />
            )}
            <div className="volt-variable-leaderboard__bar" style={{ top: height - 53, width: listWidth, height: 42 }}>
                <div className="volt-variable-leaderboard__bar-face" />
                <div className="volt-variable-leaderboard__pager-button" style={{ left: 12 }}>
                    <AirSkinButton kind="shiny" caption="<" height={25} widthMin={27} disabled={!canPrevious} aria-label="Previous page" onClick={onPrevious} />
                </div>
                <LeaderboardText text={pageText} x={50} y={12} width={listWidth - 100} size={13} bold center color={0x303030} background={0xc8c8c8} />
                <div className="volt-variable-leaderboard__pager-button" style={{ left: listWidth - 40 }}>
                    <AirSkinButton kind="shiny" caption=">" height={25} widthMin={27} disabled={!canNext} aria-label="Next page" onClick={onNext} />
                </div>
            </div>
            {hasChoices && choicesOpen && (
                <div className="volt-variable-leaderboard__choices" style={{ left: width - 235, height: choices.length * CHOICE_HEIGHT + 4 }}>
                    {choices.map((choice) => {
                        const selected = choice.variableId === selectedVariableId;

                        return (
                            <button
                                key={choice.variableId}
                                className={`volt-variable-leaderboard__choice${selected ? ' is-selected' : ''}`}
                                type="button"
                                onClick={() => {
                                    setChoicesOpen(false);
                                    onSelect?.(choice.variableId);
                                }}
                            >
                                <div className="volt-variable-leaderboard__choice-text">
                                    <NativeText
                                        transparent
                                        background={0xeeeeee}
                                        maxLines={1}
                                        maxWidth={188}
                                        overflowReplace="..."
                                        overrides={{ color: 0x202020, bold: selected }}
                                        text={choice.displayName}
                                        textStyle={selected ? 'u_bold' : 'u_regular'}
                                    />
                                </div>
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );
};
