import {
    LocalizeText,
    TryVisitRoom,
    useNavigatorData,
    useNavigatorSearch,
    useNavigatorUiState,
    useNavigatorUiStore,
    VoltCardContentView,
    VoltCardHeaderView,
    VoltCardView
} from 'volt-plugin-sdk/volt';

/** The navigator of the sample theme: the tabs of the hotel and one list of rooms. Volt keeps its links and data. */
export const SampleNavigator = () => {
    const { isVisible, currentTabCode } = useNavigatorUiState();
    const { topLevelContexts } = useNavigatorData();
    const { searchResult } = useNavigatorSearch();

    if (!isVisible) return null;

    const navigator = useNavigatorUiStore.getState();
    const rooms = searchResult?.results.flatMap((list) => list.rooms) ?? [];

    return (
        <VoltCardView uniqueKey="sample-navigator" className="sample-navigator" isResizable={false}>
            <VoltCardHeaderView headerText="Rooms" onCloseClick={() => navigator.hide()} />
            <VoltCardContentView gap={2}>
                <div className="sample-navigator__tabs">
                    {topLevelContexts?.map((context) => (
                        <button
                            key={context.code}
                            type="button"
                            data-tab={context.code}
                            className={context.code === currentTabCode ? 'is-active' : ''}
                            onClick={() => navigator.setTab(context.code)}
                        >
                            {LocalizeText(`navigator.toplevelview.${context.code}`)}
                        </button>
                    ))}
                </div>
                <div className="sample-navigator__rooms">
                    {rooms.length === 0 && <p className="sample-navigator__empty">No rooms here.</p>}
                    {rooms.map((room) => (
                        <button key={room.roomId} type="button" data-room-id={room.roomId} onClick={() => TryVisitRoom(room.roomId)}>
                            <span>{room.roomName}</span>
                            <span className="sample-navigator__users">{room.userCount}</span>
                        </button>
                    ))}
                </div>
            </VoltCardContentView>
        </VoltCardView>
    );
};
