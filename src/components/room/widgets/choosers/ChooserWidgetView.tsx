import { FC, useMemo, useState } from 'react';
import { chooserSelectionVisualizer, localizeWithFallback, RoomObjectItem } from '../../../../api';
import { VoltCardHeaderView, VoltCardView } from '../../../../common';
import { HabboDropMenuView } from '../../../../common/dropmenu/HabboDropMenuView';
import { ChooserTableView, chooserItemKey } from './ChooserTableView';
import './ChooserWidgetView.css';

const USER_TYPES = ['Habbo', 'Pet', 'Bot'] as const;
const userTypeLabel = (type: string) => localizeWithFallback(`new_user_chooser.usertype.${({ Habbo: 1, Pet: 2, Bot: 4 })[type] ?? 0}`, type);

interface ChooserWidgetViewProps {
    title: string;
    items: RoomObjectItem[];
    selectItem: (item: RoomObjectItem) => void;
    onClose: () => void;
    type?: 'furni' | 'users';
}

export const ChooserWidgetView: FC<ChooserWidgetViewProps> = ({ title, items = [], selectItem, onClose, type = 'furni' }) => {
    const [searchValue, setSearchValue] = useState('');
    // null means all owners/types; a real owner named "all" remains selectable.
    const [selectedFilter, setSelectedFilter] = useState<string>(null);
    const [selectedKey, setSelectedKey] = useState<string>(null);
    const isUsers = type === 'users';
    const ownerNames = useMemo(() => [...new Set(items.map(item => item.ownerName))].sort(), [items]);
    const activeFilter = !isUsers && !ownerNames.includes(selectedFilter) ? null : selectedFilter;
    const filteredItems = useMemo(() => items.filter(item =>
        item.name.toLocaleLowerCase().includes(searchValue.toLocaleLowerCase()) &&
        (activeFilter === null || (isUsers ? item.type : item.ownerName) === activeFilter)
    ).sort((a, b) => a.name.toLocaleLowerCase().localeCompare(b.name.toLocaleLowerCase()) || a.id - b.id), [items, searchValue, activeFilter, isUsers]);
    const searchLabel = localizeWithFallback('new_chooser.search', 'Search');
    const allLabel = isUsers ? localizeWithFallback('new_user_chooser.usertype.all', 'All types') : localizeWithFallback('new_furni_chooser.owner_selector.default', 'All owners');
    const filterValues: string[] = isUsers ? [...USER_TYPES] : ownerNames;
    // Numeric option values avoid collisions between the "all" choice and room data.
    const filterOptions = [{ value: 0, label: allLabel }, ...filterValues.map((value, index) => ({ value: index + 1, label: isUsers ? userTypeLabel(value) : value }))];
    const columns = isUsers
        ? [localizeWithFallback('new_user_chooser.col.name', 'Name'), localizeWithFallback('new_user_chooser.col.type', 'Type')]
        : [localizeWithFallback('new_furni_chooser.col.name', 'Name'), localizeWithFallback('new_furni_chooser.col.owner', 'Owner'), localizeWithFallback('new_furni_chooser.col.id', 'Id')];

    const choose = (item: RoomObjectItem) => {
        selectItem(item);
        setSelectedKey(chooserItemKey(item));
        chooserSelectionVisualizer.clearAll();
        chooserSelectionVisualizer.show(item.id, item.category);
    };
    const close = () => {
        chooserSelectionVisualizer.clearAll();
        onClose();
    };

    return (
        <VoltCardView frameStyle={3} resizeAxis="vertical" uniqueKey={`air-chooser-${type}`} className={`air-chooser air-chooser--${type}`} role="dialog" aria-label={title}
            initialPosition={{ x: Math.max(0, window.innerWidth - (isUsers ? 290 : 413) - 10), y: 10 }}>
            <VoltCardHeaderView headerText={title} onCloseClick={close} />
            <div className="air-chooser__content">
                <div className="air-chooser__filters">
                    <div className="air-chooser__search">
                        <input aria-label={searchLabel} placeholder={searchLabel} value={searchValue} onChange={event => setSearchValue(event.target.value)} />
                        {searchValue && <button type="button" className="air-chooser__clear" aria-label={localizeWithFallback('generic.clear', 'Clear')} onClick={() => setSearchValue('')} />}
                    </div>
                    <HabboDropMenuView skinStyle={3} label={columns[1]} options={filterOptions}
                        value={activeFilter === null ? 0 : filterValues.indexOf(activeFilter) + 1} onSelect={value => setSelectedFilter(value === 0 ? null : filterValues[value - 1])} />
                </div>
                <ChooserTableView key={JSON.stringify([searchValue, activeFilter])} items={filteredItems} columns={columns} type={type} selectedKey={selectedKey} onSelect={choose} userTypeLabel={userTypeLabel} />
                <div className="air-chooser__footer">
                    <span role="status">{localizeWithFallback(`new_${isUsers ? 'user' : 'furni'}_chooser.amount_indicator`, `${filteredItems.length} ${isUsers ? 'users' : 'items'} found`, ['amount'], [String(filteredItems.length)])}</span>
                </div>
            </div>
        </VoltCardView>
    );
};
