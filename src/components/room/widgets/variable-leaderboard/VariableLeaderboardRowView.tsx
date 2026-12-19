/*
 * One row of the board (AIR 47 VariableLeaderboardRowView, row_template): rank, then the username column with the face and name, which
 * opens the profile, then one centred cell per extra column with 3px on each side.
 */
import { IVariableLeaderboardDescriptor, IVariableLeaderboardRow } from '@volt/renderer';
import { FC } from 'react';
import { GetUserProfile } from '../../../../api';
import { formatVariableLeaderboardCell, IVariableLeaderboardTimeLabels } from '../../../../api/wired/WiredVariableLeaderboard';
import { LayoutHabboFaceView } from '../../../../common/layout/LayoutHabboFaceView';
import { NativeText } from '../../../../common/native-text/NativeText';

export const VARIABLE_LEADERBOARD_RANK_WIDTH = 38;

interface LeaderboardTextProps {
    text: string;
    x: number;
    y: number;
    width: number;
    size?: number;
    bold?: boolean;
    color: number;
    background: number;
    center?: boolean;
}

/** A one-line text window of the layout: auto_size center or left, overflow_replace '...'. */
export const LeaderboardText: FC<LeaderboardTextProps> = ({ text, x, y, width, size = 12, bold = false, color, background, center = false }) => (
    <div className="volt-variable-leaderboard__text" style={{ left: x, top: y, width }}>
        <NativeText
            align={center ? 'center' : 'left'}
            background={background}
            maxLines={1}
            maxWidth={width}
            overflowReplace="..."
            overrides={{ size, color, bold }}
            text={text}
            textStyle={bold ? 'u_bold' : 'u_regular'}
            width={center ? width : undefined}
        />
    </div>
);

interface VariableLeaderboardRowViewProps {
    row: IVariableLeaderboardRow;
    alternate: boolean;
    columns: IVariableLeaderboardDescriptor['columns'];
    widths: number[];
    now: number;
    labels: IVariableLeaderboardTimeLabels;
}

export const VariableLeaderboardRowView: FC<VariableLeaderboardRowViewProps> = ({ row, alternate, columns, widths, now, labels }) => {
    const background = alternate ? 0x242424 : 0x1c1c1c;
    const nameWidth = widths[0] ?? 0;
    let cellX = VARIABLE_LEADERBOARD_RANK_WIDTH + nameWidth;

    return (
        <div className="volt-variable-leaderboard__row" style={{ backgroundColor: alternate ? '#242424' : '#1c1c1c' }}>
            <LeaderboardText text={`${row.rank}`} x={0} y={4} width={VARIABLE_LEADERBOARD_RANK_WIDTH} bold center color={0xffffff} background={background} />
            <button
                aria-label={row.username}
                className="volt-variable-leaderboard__profile"
                style={{ left: VARIABLE_LEADERBOARD_RANK_WIDTH, width: nameWidth }}
                type="button"
                onClick={() => GetUserProfile(row.userId)}
            >
                <LayoutHabboFaceView className="volt-variable-leaderboard__face" figure={row.figure} />
                <LeaderboardText text={row.username} x={31} y={4} width={Math.max(0, nameWidth - 34)} bold color={0xffffff} background={background} />
            </button>
            {columns.slice(1).map((column, index) => {
                const width = widths[index + 1];
                const x = cellX + 3;

                cellX += width;

                return (
                    <LeaderboardText
                        key={index}
                        text={formatVariableLeaderboardCell(row, column.type, now, labels)}
                        x={x}
                        y={4}
                        width={Math.max(0, width - 6)}
                        center
                        color={0xffffff}
                        background={background}
                    />
                );
            })}
        </div>
    );
};
