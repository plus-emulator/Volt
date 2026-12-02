import { CSSProperties, FC, PointerEvent, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { CreateLinkEvent, IsPhoneLayout, LocalizeText, localizeWithFallback, useVoltLayout } from '../../api';
import createRoomImg from '../../assets/images/navigator/air/create-room.png';
import promoteRoomImg from '../../assets/images/navigator/air/promote-room.png';
import quicklinkAdd from '../../assets/images/navigator/air/quicklink-add.png';
import randomRoomImg from '../../assets/images/navigator/air/random-room.png';
import { DraggableWindow } from '../../common';
import { NativeCenteredField } from '../../common/native-text/NativeCenteredField';
import { loadNativeFont } from '../../common/native-text/NativeFont';
import { NativeText } from '../../common/native-text/NativeText';
import { NativeFont } from '../../common/native-text/NativeTextTypes';
import { nativeTextStyles } from '../../common/native-text/NativeTextStyles';
import { useNavigatorData, useNavigatorRoomInfoPopupStore, useNavigatorSearch, useNavigatorUiState, useNavigatorUiStore } from '../../hooks';
import { NavigatorEmptyStateView } from './views/search/NavigatorEmptyStateView';
import { NavigatorSearchResultView } from './views/search/NavigatorSearchResultView';
import { NavigatorSearchSavesResultView } from './views/search/NavigatorSearchSavesResultView';
import { NavigatorSearchView } from './views/search/NavigatorSearchView';

// A label autosizes to its unhinted text width (DefineFont3 advances) rounded up, plus the 2px field gutters.
const labelFieldWidth = (font: NativeFont, text: string, size: number) => {
    let units = 0;

    for (const character of text) units += font.swfGlyphs.get(character.charCodeAt(0))?.advance ?? 0;

    return Math.ceil((units * size) / font.swfFont.emSquare) + 4;
};

const persistNavigatorBounds = (element: HTMLElement | null) => {
    if (!element) return;
    const rect = element.getBoundingClientRect();
    useNavigatorUiStore.getState().persistWindowSettings({
        x: Math.round(rect.left),
        y: Math.round(rect.top),
        width: element.offsetWidth,
        height: element.offsetHeight
    });
};

export const NavigatorView: FC<{}> = () => {
    const { topLevelContext, topLevelContexts, navigatorSearches } = useNavigatorData();
    const { searchResult, isFetching } = useNavigatorSearch();
    const { isVisible, isCreatorOpen, isOpenSavesSearches, currentTabCode, windowX, windowY, windowHeight } = useNavigatorUiState();
    const elementRef = useRef<HTMLDivElement>(null);
    const [resultsScrollable, setResultsScrollable] = useState(false);
    const frameRef = useRef<HTMLDivElement>(null);
    const [tabFont, setTabFont] = useState<NativeFont | null>(null);
    const tabsRef = useRef<HTMLDivElement>(null);
    const resizeRef = useRef<{ y: number; height: number; scale: number } | null>(null);
    // Phones always show the saved searches, as a row of chips above the results.
    const isPhone = IsPhoneLayout(useVoltLayout());
    const showsSavedSearches = isOpenSavesSearches || isPhone;
    const onPositionChange = useCallback((position: { x: number; y: number }) => {
        useNavigatorUiStore.setState({ windowX: position.x, windowY: position.y });
        requestAnimationFrame(() => persistNavigatorBounds(frameRef.current));
    }, []);

    useEffect(() => {
        if (!searchResult) return;
        if (elementRef.current) elementRef.current.scrollTop = 0;
        useNavigatorRoomInfoPopupStore.getState().hide();
    }, [searchResult]);

    useEffect(() => {
        if (!isVisible || tabFont) return;

        let disposed = false;

        loadNativeFont(nativeTextStyles.button_shiny_regular).then((loaded) => {
            if (!disposed) setTabFont(loaded.font);
        });

        return () => {
            disposed = true;
        };
    }, [isVisible, tabFont]);

    useLayoutEffect(() => {
        const tabs = tabsRef.current;
        if (!tabs) return;

        const labels = tabs.querySelectorAll<HTMLElement>('.volt-navigator-air__tab-label');

        // The tab button starts at the 88px layout width and resizes to its label (field + 10px margins) centred in it.
        const sizeTabs = () => {
            for (const label of labels) {
                const fieldWidth = tabFont ? labelFieldWidth(tabFont, label.firstElementChild?.textContent ?? '', 12) : Math.ceil(label.getBoundingClientRect().width);
                const labelWidth = fieldWidth + 20;
                const tabWidth = Math.max(labelWidth, Math.ceil((88 - labelWidth) / 2) + labelWidth);
                label.parentElement.style.setProperty('--navigator-tab-width', `${tabWidth}px`);
                label.parentElement.style.setProperty('--navigator-tab-text-left', `${Math.floor((tabWidth - Math.ceil(label.getBoundingClientRect().width)) / 2) + 1}px`);
            }
        };

        const observer = new ResizeObserver(sizeTabs);
        labels.forEach((label) => observer.observe(label));
        sizeTabs();

        return () => observer.disconnect();
    }, [isVisible, topLevelContexts, tabFont]);

    useLayoutEffect(() => {
        const results = elementRef.current;
        if (!results) return;

        const updateScrollState = () => setResultsScrollable(results.scrollHeight > results.clientHeight);
        const observer = new ResizeObserver(updateScrollState);
        observer.observe(results);
        Array.from(results.children).forEach((child) => observer.observe(child));
        updateScrollState();

        return () => observer.disconnect();
    }, [isVisible, isCreatorOpen, searchResult, topLevelContexts]);

    const quickLinksLabel = localizeWithFallback('navigator.quick.links.title', 'Quick links');
    const navigatorLabel = localizeWithFallback('navigator.title', 'Navigator');
    const quickLinksToggleLabel = localizeWithFallback('navigator.tooltip.left.show.hide', 'Show or hide quick links');
    const showPromote = searchResult?.code === 'myworld_view' || searchResult?.code === 'roomads_view';
    const headerText = isFetching ? LocalizeText('navigator.title.is.busy') : LocalizeText('navigator.title');

    const onToggleQuickLinks = () => {
        useNavigatorRoomInfoPopupStore.getState().hide();
        useNavigatorUiStore.getState().toggleSavesSearches();
        requestAnimationFrame(() => persistNavigatorBounds(frameRef.current));
    };

    const onCreateRoom = () => {
        useNavigatorRoomInfoPopupStore.getState().hide();
        useNavigatorUiStore.getState().openCreator();
    };

    const onRandomRoom = () => {
        useNavigatorRoomInfoPopupStore.getState().hide();
        CreateLinkEvent('navigator/goto/random_friending_room');
        useNavigatorUiStore.getState().hide();
    };

    const onPromoteRoom = () => {
        useNavigatorRoomInfoPopupStore.getState().hide();
        CreateLinkEvent('catalog/open/room_ad');
    };

    const onResizeStart = (event: PointerEvent<HTMLButtonElement>) => {
        if (event.button !== 0 || !frameRef.current) return;

        event.stopPropagation();
        event.currentTarget.setPointerCapture(event.pointerId);
        resizeRef.current = {
            y: event.clientY,
            height: windowHeight || 628,
            scale: frameRef.current.getBoundingClientRect().height / frameRef.current.offsetHeight
        };
    };

    const onResizeMove = (event: PointerEvent<HTMLButtonElement>) => {
        const start = resizeRef.current;
        if (!start) return;

        const height = Math.max(500, Math.round(start.height + (event.clientY - start.y) / start.scale));
        useNavigatorUiStore.setState({ windowHeight: height });
    };

    const onResizeEnd = () => {
        if (!resizeRef.current) return;

        resizeRef.current = null;
        persistNavigatorBounds(frameRef.current);
    };

    return (
        <>
            {isVisible && topLevelContexts?.length > 0 && (
                <DraggableWindow
                    uniqueKey="navigator"
                    handleSelector=".volt-navigator-air__caption"
                    initialPosition={{ x: windowX, y: windowY }}
                    constrainToViewport={true}
                    touchPresentation="full"
                    onPositionChange={onPositionChange}
                >
                    <div
                        ref={frameRef}
                        className={`volt-navigator-air${isOpenSavesSearches ? ' is-quick-links' : ''}`}
                        data-air-frame="ubuntu-3"
                        data-volt-part="window"
                        style={{ '--navigator-height': `${windowHeight || 628}px` } as CSSProperties}
                    >
                        <div className="volt-navigator-air__skin" aria-hidden="true" />
                        <div className="volt-navigator-air__tab-shelf" aria-hidden="true" />
                        <div className="volt-navigator-air__caption" data-volt-part="window-header">
                            <span className="volt-navigator-air__title" data-volt-part="window-title">
                                <NativeCenteredField width={isOpenSavesSearches ? 566 : 413}>
                                    <NativeText
                                        text={headerText}
                                        textStyle="u_frame_title"
                                        background={0x377998}
                                        overrides={{ color: 0xffffff }}
                                        nativeResolution
                                    />
                                </NativeCenteredField>
                            </span>
                            <button
                                type="button"
                                className="volt-navigator-air__close volt-navigator-air__help"
                                aria-label={LocalizeText('generic.help')}
                                onClick={() => CreateLinkEvent('habbopages/navigator')}
                            />
                            <button
                                type="button"
                                className="volt-navigator-air__close"
                                data-volt-part="window-close"
                                aria-label={LocalizeText('generic.close')}
                                onClick={() => useNavigatorUiStore.getState().hide()}
                            />
                        </div>
                        <button
                            type="button"
                            className="volt-navigator-air__quick-toggle"
                            aria-label={quickLinksToggleLabel}
                            aria-expanded={isOpenSavesSearches}
                            onClick={onToggleQuickLinks}
                        >
                            <img src={quicklinkAdd} alt="" width={18} height={18} />
                        </button>
                        <div ref={tabsRef} className="volt-navigator-air__tabs" role="tablist" data-volt-part="window-tabs">
                            {topLevelContexts &&
                                topLevelContexts.length > 0 &&
                                topLevelContexts.map((context) => {
                                    const active = currentTabCode ? currentTabCode === context.code : topLevelContext === context;

                                    return (
                                        <button
                                            key={context.code}
                                            type="button"
                                            role="tab"
                                            aria-selected={active}
                                            className={`volt-navigator-air__tab${active ? ' is-active' : ''}`}
                                            data-volt-part="tab"
                                            onClick={() => {
                                                useNavigatorRoomInfoPopupStore.getState().hide();
                                                useNavigatorUiStore.getState().setTab(context.code);
                                            }}
                                        >
                                            <span className="volt-navigator-air__tab-label">
                                                {(active ? ([['selected', 0xeceae0]] as const) : ([['default', 0xcbc9c1], ['hover', 0xf6f5f0]] as const)).map(([state, background]) => (
                                                    <NativeText
                                                        key={state}
                                                        className={`volt-navigator-air__tab-label-${state}`}
                                                        text={LocalizeText('navigator.toplevelview.' + context.code)}
                                                        textStyle="button_shiny_regular"
                                                        background={background}
                                                        nativeResolution
                                                    />
                                                ))}
                                            </span>
                                        </button>
                                    );
                                })}
                        </div>
                        <div className="volt-navigator-air__body">
                            <div className="volt-navigator-air__workspace">
                                {showsSavedSearches && (
                                    <nav className="volt-navigator-air__quick-links" aria-label={quickLinksLabel}>
                                        <NavigatorSearchSavesResultView searches={navigatorSearches || []} />
                                    </nav>
                                )}
                                <main className="volt-navigator-air__main" aria-label={navigatorLabel}>
                                    <NavigatorSearchView searchResult={searchResult} />
                                    <div ref={elementRef} className="volt-navigator-air__results has-air-scrollbar" data-scrollable={resultsScrollable}>
                                        {searchResult &&
                                            searchResult.results.map((result, index) => (
                                                <NavigatorSearchResultView
                                                    key={result.code || index}
                                                    searchResult={result}
                                                    parentCode={searchResult.code}
                                                    parentFilter={searchResult.data}
                                                    forceOpen={searchResult.results.length === 1}
                                                />
                                            ))}
                                        {searchResult && (!searchResult.results || searchResult.results.length === 0) && (
                                            <NavigatorEmptyStateView code={searchResult.code} />
                                        )}
                                    </div>
                                    {isFetching && <div className="volt-navigator-air__busy-mask" aria-hidden="true" />}
                                    <div className="volt-navigator-air__actions">
                                        {[
                                            { type: 'create', label: localizeWithFallback('navigator.create.room', LocalizeText('navigator.createroom.create')), image: createRoomImg, open: onCreateRoom },
                                            showPromote
                                                ? { type: 'promote', label: LocalizeText('navigator.promote.room'), image: promoteRoomImg, open: onPromoteRoom }
                                                : { type: 'random', label: LocalizeText('navigator.random.room'), image: randomRoomImg, open: onRandomRoom }
                                        ].map(({ type, label, image, open }) => (
                                            <button key={type} type="button" className={`volt-navigator-air__action volt-navigator-air__action--${type}`} onClick={open}>
                                                {isPhone ? <span>{label}</span> : (
                                                    <>
                                                        <div className="volt-navigator-air__action-content">
                                                            <img src={image} alt="" />
                                                            <span>
                                                                <NativeText text={label} textStyle="id_heading_2" background={0} transparent width={125} align="center" nativeResolution />
                                                            </span>
                                                        </div>
                                                        <i className="volt-navigator-air__action-border" aria-hidden="true" />
                                                    </>
                                                )}
                                            </button>
                                        ))}
                                    </div>
                                </main>
                            </div>
                        </div>
                        <button
                            type="button"
                            className="volt-navigator-air__resize"
                            aria-label={localizeWithFallback('navigator.resize', 'Resize Navigator')}
                            onPointerDown={onResizeStart}
                            onPointerMove={onResizeMove}
                            onPointerUp={onResizeEnd}
                            onPointerCancel={onResizeEnd}
                            onLostPointerCapture={onResizeEnd}
                            onKeyDown={(event) => {
                                if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;

                                event.preventDefault();
                                const height = Math.max(500, (windowHeight || 628) + (event.key === 'ArrowUp' ? -10 : 10));
                                useNavigatorUiStore.setState({ windowHeight: height });
                            }}
                            onKeyUp={(event) => {
                                if (event.key === 'ArrowUp' || event.key === 'ArrowDown') persistNavigatorBounds(frameRef.current);
                            }}
                        />
                    </div>
                </DraggableWindow>
            )}
        </>
    );
};
