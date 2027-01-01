import { GetSessionDataManager, IFurnitureData } from '@volt/renderer';
import { ChangeEvent, FC, KeyboardEvent, useCallback, useEffect, useRef, useState } from 'react';
import {
    CatalogPage,
    FurnitureOffer,
    GetProductDataForLocalization,
    IPurchasableOffer,
    LocalizeText,
    localizeWithFallback,
    PageLocalization,
    SearchResult
} from '../../../../../api';
import { NativeText } from '../../../../../common/native-text/NativeText';
import { useCatalogActions, useCatalogData, useCatalogUiState } from '../../../../../hooks';
import { useCatalogStore } from '../../../../../hooks/catalog/catalogStore';
import { getNodesByOfferIdFromMap } from '../../../../../hooks/catalog/useCatalog.helpers';
import { readCatalogIndex } from '../../../../../hooks/catalog/useCatalogQueries';
import { hotelText, searchHotelTexts } from '../../../../../plugins/hotelTexts';
import {
    CATALOG_SEARCH_DEBOUNCE_MS,
    filterCatalogSearchNodes,
    findCatalogSearchMatches,
    isCatalogSearchEnterKey,
    shouldRunCatalogSearch
} from './catalogSearch.helpers';

/** HabboCatalog.ensureSearchEntries: a furni is found by its name and by its product data name, in the words of the hotel and as Volt shows them. */
const getSearchTerms = (furniture: IFurnitureData): string[] => {
    const productData = GetProductDataForLocalization(furniture.fullName) ?? GetProductDataForLocalization(furniture.className);

    return [furniture.name, hotelText(furniture.name), productData?.hotelName, productData?.name];
};

export interface CatalogSearchViewProps {
    onSearchSubmit?: () => void;
}

export const CatalogSearchView: FC<CatalogSearchViewProps> = ({ onSearchSubmit }) => {
    const [searchValue, setSearchValue] = useState('');
    const searchTimeout = useRef<ReturnType<typeof setTimeout>>(null);
    const { rootNode = null } = useCatalogData();
    const inputRef = useRef<HTMLInputElement>(null);
    const { currentType = null, previousPageId = -1, setSearchResult = null, setCurrentPage = null } = useCatalogUiState();
    const { openPageById = null } = useCatalogActions();

    // HabboCatalog.performSearch (HabboCatalog.as:1901-1968): the results page, and the navigator filtered to the pages
    // that sell a match or whose name holds the text.
    const runSearch = useCallback(
        (search: string) => {
            if (!rootNode || !search.length) return;

            const furnitureDatas = GetSessionDataManager().getAllFurnitureData();

            if (!furnitureDatas || !furnitureDatas.length) return;

            const index = readCatalogIndex(currentType);
            const nodesByOfferId = (offerId: number) => getNodesByOfferIdFromMap(offerId, index?.offersToNodes, true);
            const matches = searchHotelTexts(() => findCatalogSearchMatches(furnitureDatas, search, currentType, nodesByOfferId, getSearchTerms));
            const offers: IPurchasableOffer[] = matches.offers.map((match) => new FurnitureOffer(match.furniture, match.offerId, match.isRent));
            const nodes = searchHotelTexts(() => filterCatalogSearchNodes(search, matches.furniLines, matches.pageIds, rootNode));

            useCatalogStore.setState({ activeNodes: [], openNodes: [] });
            setSearchResult(new SearchResult(search, offers, nodes));
            setCurrentPage(
                new CatalogPage(
                    -1,
                    'default_3x3',
                    new PageLocalization(
                        ['catalog_header_roombuilder', 'credits_v3_teaser'],
                        [LocalizeText('catalog.search.results', ['count', 'needle'], [String(offers.length), search])],
                        false
                    ),
                    offers,
                    false,
                    1,
                    currentType
                )
            );
        },
        [currentType, rootNode, setCurrentPage, setSearchResult]
    );

    // HabboCatalog.onClearSearch: an empty field goes back to the page that was open before the search.
    const endSearch = useCallback(() => {
        setSearchResult(null);
        setCurrentPage(null);

        if (previousPageId > 0) openPageById(previousPageId);
    }, [openPageById, previousPageId, setCurrentPage, setSearchResult]);

    const scheduleSearch = useCallback(
        (value: string, immediate = false) => {
            if (searchTimeout.current) clearTimeout(searchTimeout.current);

            if (!value.length) {
                endSearch();

                return;
            }

            if (immediate) {
                runSearch(value);

                return;
            }

            if (!shouldRunCatalogSearch(value)) return;

            searchTimeout.current = setTimeout(() => runSearch(value), CATALOG_SEARCH_DEBOUNCE_MS);
        },
        [endSearch, runSearch]
    );

    const onSearchChange = (event: ChangeEvent<HTMLInputElement>) => {
        const value = event.target.value;

        setSearchValue(value);
        scheduleSearch(value);
    };

    const onSearchKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
        if (!isCatalogSearchEnterKey(event.key, searchValue)) return;

        event.preventDefault();
        scheduleSearch(searchValue, true);

        if (onSearchSubmit) {
            inputRef.current?.blur();
            onSearchSubmit();
        }
    };

    const clearSearch = () => {
        if (searchTimeout.current) clearTimeout(searchTimeout.current);

        setSearchValue('');
        endSearch();
        inputRef.current?.focus();
    };

    useEffect(() => {
        if (searchValue) scheduleSearch(searchValue);
    }, [currentType, rootNode]);

    useEffect(() => () => searchTimeout.current && clearTimeout(searchTimeout.current), []);

    const hasQuery = searchValue.length > 0;

    return (
        <div className="volt-catalog-search">
            {/* search.helper: ${catalog.search} in 0x666666 at blend 0.5 (0xb2b2b2 on the white field) until something is typed. */}
            {!hasQuery && (
                <NativeText
                    nativeResolution
                    background={0xffffff}
                    className="volt-catalog-search-helper"
                    overrides={{ color: 0xb2b2b2 }}
                    text={LocalizeText('catalog.search')}
                    textStyle="u_regular"
                />
            )}
            <input
                ref={inputRef}
                aria-label={LocalizeText('catalog.search')}
                className="volt-catalog-search-input"
                type="text"
                value={searchValue}
                onChange={onSearchChange}
                onKeyDown={onSearchKeyDown}
            />
            <button
                aria-label={hasQuery ? localizeWithFallback('generic.clear', 'Clear') : LocalizeText('catalog.search')}
                className={`volt-catalog-search-pen${hasQuery ? ' is-filled' : ' is-empty'}`}
                type="button"
                onClick={clearSearch}
            />
        </div>
    );
};
