import { NavigatorAddSavedSearchComposer, NavigatorSearchResultList, PerkEnum } from '@volt/renderer';
import { FC } from 'react';
import { LocalizeText, localizeWithFallback, NavigatorSearchResultViewDisplayMode, SendMessageComposer } from '../../../../api';
import categoryCollapse from '../../../../assets/images/navigator/air/category-collapse.png';
import categoryExpand from '../../../../assets/images/navigator/air/category-expand.png';
import categoryShowMore from '../../../../assets/images/navigator/air/category-show-more.png';
import navViewMini from '../../../../assets/images/navigator/air/nav-view-mini.png';
import navViewRow from '../../../../assets/images/navigator/air/nav-view-row.png';
import navViewThumbs from '../../../../assets/images/navigator/air/nav-view-thumbs.png';
import quicklinkAdd from '../../../../assets/images/navigator/air/quicklink-add.png';
import { NativeText } from '../../../../common/native-text/NativeText';
import { useNavigatorUiStore } from '../../../../hooks';
import { usePerkAllowed } from '../../../../state/perkAllowancesStore';
import { NavigatorSearchResultItemView } from './NavigatorSearchResultItemView';

export interface NavigatorSearchResultViewProps {
    searchResult: NavigatorSearchResultList;
    parentCode?: string;
    parentFilter?: string;
    forceOpen?: boolean;
}

const isEventView = (code: string) => code === 'roomads_view' || code === 'new_ads' || code.startsWith('eventcategory__');

export const NavigatorSearchResultView: FC<NavigatorSearchResultViewProps> = (props) => {
    const { searchResult = null, parentCode = '', parentFilter = '', forceOpen = false } = props;
    const isExtended = useNavigatorUiStore((state) => {
        if (forceOpen && !state.collapsedResultCodes.includes(searchResult.code)) return true;

        return state.expandedResultCodes.includes(searchResult.code) || (!state.collapsedResultCodes.includes(searchResult.code) && !searchResult.closed);
    });
    const canToggleViewMode = usePerkAllowed(PerkEnum.NAVIGATOR_ROOM_THUMBNAIL_CAMERA);
    const chosenMode = useNavigatorUiStore((state) => state.resultViewModes[searchResult.code] ?? searchResult.mode);
    // AIR BlockResultsView.as:201: without the thumbnail camera perk only the official view keeps the server's mode.
    const displayMode = canToggleViewMode ? chosenMode : parentCode === 'official_view' ? searchResult.mode : NavigatorSearchResultViewDisplayMode.LIST;

    const getResultTitle = () => {
        const name = searchResult.code;

        if (searchResult.data) return searchResult.data;
        if (!name || !name.length) return '';
        if (name.startsWith('${')) return name.slice(2, name.length - 1);

        return localizeWithFallback('navigator.searchcode.title.' + name, name);
    };

    const toggleDisplayMode = () => {
        const nextMode =
            displayMode === NavigatorSearchResultViewDisplayMode.LIST
                ? NavigatorSearchResultViewDisplayMode.THUMBNAILS
                : NavigatorSearchResultViewDisplayMode.LIST;

        useNavigatorUiStore.getState().setResultViewMode(searchResult.code, nextMode);
    };

    const showMore = () => {
        if (searchResult.action == 1) {
            useNavigatorUiStore.getState().setSearch(searchResult.code, parentFilter);
            return;
        }
        if (searchResult.action == 2) useNavigatorUiStore.getState().goBack();
    };

    const isTileMode = displayMode >= NavigatorSearchResultViewDisplayMode.THUMBNAILS;
    const resultTitle = getResultTitle();
    const listViewLabel = localizeWithFallback('navigator.viewmode.list', 'Show rooms as a list');
    const tileViewLabel = localizeWithFallback('navigator.viewmode.tiles', 'Show rooms as tiles');
    const hideSave = parentCode.includes('official_view');
    const featured = parentCode === 'official_view' && searchResult.rooms.length <= 3;
    const eventTitle = isEventView(searchResult.code) || isEventView(parentCode);

    return (
        <section data-featured={featured || undefined} className={`volt-navigator-air__category${isExtended ? '' : ' is-collapsed'}`}>
            <header className="volt-navigator-air__category-header">
                <button
                    type="button"
                    className="volt-navigator-air__category-toggle"
                    aria-label={resultTitle}
                    aria-expanded={isExtended}
                    onClick={() => useNavigatorUiStore.getState().setResultCollapsed(searchResult.code, isExtended)}
                >
                    {(!isExtended || searchResult.action !== 2) && <img src={isExtended ? categoryCollapse : categoryExpand} alt="" />}
                    <NativeText
                        className="volt-navigator-air__category-name"
                        text={resultTitle}
                        textStyle="u_regular"
                        background={0xffffff}
                        overrides={{ size: 14, color: 0x0f557b }}
                        maxWidth={270}
                        nativeResolution
                    />
                </button>
                <div className="volt-navigator-air__category-controls">
                    {isExtended && canToggleViewMode && displayMode === NavigatorSearchResultViewDisplayMode.LIST && (
                        <button
                            type="button"
                            className="volt-navigator-air__icon-button"
                            aria-label={tileViewLabel}
                            title={tileViewLabel}
                            onClick={toggleDisplayMode}
                        >
                            <img src={navViewThumbs} alt="" />
                        </button>
                    )}
                    {isExtended && canToggleViewMode && isTileMode && (
                        <button
                            type="button"
                            className="volt-navigator-air__icon-button"
                            aria-label={listViewLabel}
                            title={listViewLabel}
                            onClick={toggleDisplayMode}
                        >
                            <img src={navViewRow} alt="" />
                        </button>
                    )}
                    {searchResult.action > 0 && searchResult.action === 1 && (
                        <button type="button" className="volt-navigator-air__icon-button volt-navigator-air__icon-button--more" title={LocalizeText('navigator.more.rooms')} onClick={showMore}>
                            <img src={categoryShowMore} alt="" />
                        </button>
                    )}
                    {isExtended && searchResult.action === 2 && (
                        <button type="button" className="volt-navigator-air__icon-button" title={LocalizeText('navigator.back')} onClick={showMore}>
                            <img src={navViewMini} alt="" />
                        </button>
                    )}
                    {!hideSave && (
                        <button
                            type="button"
                            className="volt-navigator-air__category-save"
                            aria-label={LocalizeText('navigator.tooltip.add.saved.search')}
                            title={LocalizeText('navigator.tooltip.add.saved.search')}
                            onClick={() => SendMessageComposer(new NavigatorAddSavedSearchComposer(searchResult.code, parentFilter))}
                        >
                            <img src={quicklinkAdd} alt="" />
                        </button>
                    )}
                </div>
            </header>
            {isExtended && (
                <div className={isTileMode ? 'volt-navigator-air__tiles' : 'volt-navigator-air__rows'}>
                    {searchResult.rooms.map((room, index) => (
                        <NavigatorSearchResultItemView
                            key={room.roomId || index}
                            roomData={room}
                            thumbnail={isTileMode}
                            eventTitle={eventTitle}
                            stripe={isTileMode ? Math.floor(index / 3) % 2 === 1 : index % 2 === 1}
                        />
                    ))}
                </div>
            )}
        </section>
    );
};
