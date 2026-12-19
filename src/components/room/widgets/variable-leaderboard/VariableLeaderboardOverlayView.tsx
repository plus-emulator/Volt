/*
 * The variable leaderboards in the room (AIR 47 VariableLeaderboardController and VariableLeaderboardView): one board per published
 * overlay, hung on its tile and scaled with the room zoom. Players cannot move a board. While a wired editor changes a leaderboard, that
 * board shows the editor's settings and can be dragged to a new location, and the other boards fade to 35%. A box that is not published
 * yet shows an empty board for this.
 */
import { IVariableLeaderboardDescriptor, IVariableLeaderboardLocation } from '@volt/renderer';
import { FC, PointerEvent, PropsWithChildren, useEffect, useMemo, useRef, useState } from 'react';
import { AddAnimationTickerCallback, localizeWithFallback } from '../../../../api';
import {
    collectVariableLeaderboardPageRows,
    IVariableLeaderboardTimeLabels,
    variableLeaderboardPageCount
} from '../../../../api/wired/WiredVariableLeaderboard';
import { useRoom } from '../../../../hooks';
import { IVariableLeaderboardOverlayState, useVariableLeaderboards } from '../../../../hooks/rooms/useVariableLeaderboards';
import { useVariableLeaderboardEditStore } from '../../../../state';
import { projectVariableLeaderboard, unprojectVariableLeaderboard } from './VariableLeaderboardLocation';
import { VariableLeaderboardBody, VariableLeaderboardPanelView } from './VariableLeaderboardPanelView';

/** The relative times in the rows are refreshed on this clock (Controller RELATIVE_TIME_REFRESH_INTERVAL_MS). */
const RELATIVE_TIME_REFRESH_MS = 30000;
const FADED_OPACITY = 0.35;

const MONTH_NAMES = ['Jan.', 'Feb.', 'Mar.', 'Apr.', 'May', 'Jun.', 'Jul.', 'Aug.', 'Sep.', 'Oct.', 'Nov.', 'Dec.'];

const TIME_LABELS: IVariableLeaderboardTimeLabels = {
    minutesAgo: (minutes) => localizeWithFallback('wiredfurni.variable_leaderboard.minutes_ago', '%minutes%m ago').replace('%minutes%', `${minutes}`),
    month: (month) => localizeWithFallback(`wiredfurni.params.time.month.${month}`, MONTH_NAMES[month - 1] ?? '')
};

const useNow = (intervalMs: number): number => {
    const [now, setNow] = useState(() => Date.now());

    useEffect(() => {
        const timer = window.setInterval(() => setNow(Date.now()), intervalMs);

        return () => window.clearInterval(timer);
    }, [intervalMs]);

    return now;
};

interface IDrag {
    pointerId: number;
    startX: number;
    startY: number;
    anchorX: number;
    anchorY: number;
}

interface VariableLeaderboardAnchorViewProps {
    roomId: number;
    location: IVariableLeaderboardLocation;
    faded: boolean;
    /** Given while the board is being placed: dragging it picks a new location. */
    onMove?: (location: IVariableLeaderboardLocation) => void;
}

/** Keeps the board's bottom centre on its location every frame, so it follows the room when the room is moved or zoomed. */
const VariableLeaderboardAnchorView: FC<PropsWithChildren<VariableLeaderboardAnchorViewProps>> = ({ roomId, location, faded, onMove, children }) => {
    const elementRef = useRef<HTMLDivElement>(null);
    const dragRef = useRef<IDrag | null>(null);
    const { tileX, tileY, offsetX, altitude } = location;

    useEffect(() => {
        const updatePosition = () => {
            const element = elementRef.current;

            if (!element) return;

            const anchor = projectVariableLeaderboard(roomId, { tileX, tileY, offsetX, altitude });

            if (!anchor) {
                element.style.visibility = 'hidden';
                return;
            }

            // VariableLeaderboardView.setAnchor rounds the top-left of the scaled board, so the board stays on whole pixels.
            element.style.visibility = 'visible';
            element.style.left = `${Math.round(anchor.x - (element.offsetWidth * anchor.scale) / 2)}px`;
            element.style.top = `${Math.round(anchor.y - element.offsetHeight * anchor.scale)}px`;
            element.style.transform = `scale(${anchor.scale})`;
        };

        updatePosition();

        return AddAnimationTickerCallback(updatePosition);
    }, [roomId, tileX, tileY, offsetX, altitude]);

    const startDrag = (event: PointerEvent<HTMLDivElement>) => {
        if (!onMove || event.button !== 0 || (event.target as HTMLElement).closest('button')) return;

        const anchor = projectVariableLeaderboard(roomId, location);

        if (!anchor) return;

        event.currentTarget.setPointerCapture(event.pointerId);
        dragRef.current = { pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, anchorX: anchor.x, anchorY: anchor.y };
    };

    const drag = (event: PointerEvent<HTMLDivElement>) => {
        const current = dragRef.current;

        if (!onMove || !current || current.pointerId !== event.pointerId) return;

        const next = unprojectVariableLeaderboard(roomId, current.anchorX + event.clientX - current.startX, current.anchorY + event.clientY - current.startY);

        if (next) onMove(next);
    };

    const endDrag = () => {
        dragRef.current = null;
    };

    return (
        <div
            ref={elementRef}
            className="volt-variable-leaderboard-anchor"
            style={{ visibility: 'hidden', opacity: faded ? FADED_OPACITY : undefined }}
            onPointerDown={startDrag}
            onPointerMove={drag}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
        >
            {children}
        </div>
    );
};

interface VariableLeaderboardBoardViewProps {
    overlay: IVariableLeaderboardOverlayState;
    /** The editor's settings while this board is being edited. */
    descriptor: IVariableLeaderboardDescriptor;
    now: number;
    onPage: (page: number) => void;
    onSelect: (variableId: string) => void;
}

const VariableLeaderboardBoardView: FC<VariableLeaderboardBoardViewProps> = ({ overlay, descriptor, now, onPage, onSelect }) => {
    const { selectedVariableId, page, chunks } = overlay;
    const rows = useMemo(() => collectVariableLeaderboardPageRows(page, chunks), [page, chunks]);
    const pageCount = variableLeaderboardPageCount(page);
    const hasTotal = page.total !== null && page.total > 0;
    let body: VariableLeaderboardBody = 'rows';

    if (selectedVariableId === null || page.total === 0) body = 'empty';
    else if (rows === null) body = 'loading';

    return (
        <VariableLeaderboardPanelView
            descriptor={descriptor}
            selectedVariableId={selectedVariableId}
            body={body}
            rows={rows ?? []}
            page={page.page + 1}
            pageCount={pageCount}
            canPrevious={hasTotal && page.page > 0}
            canNext={hasTotal && page.page + 1 < pageCount}
            now={now}
            labels={TIME_LABELS}
            onPrevious={() => onPage(page.page - 1)}
            onNext={() => onPage(page.page + 1)}
            onSelect={onSelect}
        />
    );
};

/**
 * The room's variable leaderboards. The state comes from useVariableLeaderboards, which is mounted here once with the room widgets; the
 * boards are dropped with the room.
 */
export const VariableLeaderboardOverlayView: FC<{}> = () => {
    const { roomSession = null } = useRoom();
    const edit = useVariableLeaderboardEditStore((state) => state.edit);
    const { overlays, showPage, selectVariable } = useVariableLeaderboards(edit?.descriptor ?? null);
    const now = useNow(RELATIVE_TIME_REFRESH_MS);
    const editedId = edit?.descriptor.overlayInstanceId ?? null;
    const draft = edit && editedId === 0 ? edit.descriptor : null;

    if (!roomSession || (overlays.length === 0 && !draft)) return null;

    return (
        <div className="volt-variable-leaderboard-layer" data-testid="variable-leaderboard-layer">
            {overlays.map((overlay) => {
                const overlayId = overlay.descriptor.overlayInstanceId;
                const edited = editedId === overlayId;
                const descriptor = edited ? edit.descriptor : overlay.descriptor;

                return (
                    <VariableLeaderboardAnchorView
                        key={overlayId}
                        roomId={roomSession.roomId}
                        location={descriptor.location}
                        faded={editedId !== null && !edited}
                        onMove={edited ? edit.moveTo : undefined}
                    >
                        <VariableLeaderboardBoardView
                            overlay={overlay}
                            descriptor={descriptor}
                            now={now}
                            onPage={(page) => showPage(overlayId, page)}
                            onSelect={(variableId) => selectVariable(overlayId, variableId)}
                        />
                    </VariableLeaderboardAnchorView>
                );
            })}
            {draft && (
                <VariableLeaderboardAnchorView roomId={roomSession.roomId} location={draft.location} faded={false} onMove={edit.moveTo}>
                    <VariableLeaderboardPanelView
                        descriptor={draft}
                        selectedVariableId={draft.choices.length ? draft.defaultVariableId : null}
                        body="empty"
                        rows={[]}
                        page={1}
                        pageCount={1}
                        canPrevious={false}
                        canNext={false}
                        now={now}
                        labels={TIME_LABELS}
                    />
                </VariableLeaderboardAnchorView>
            )}
        </div>
    );
};
