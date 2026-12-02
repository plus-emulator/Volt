import { CSSProperties, FC, ReactNode, Suspense, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import type { ScreenPlace } from '../../packages/plugin-sdk';
import { ContextMenuListItemView } from '../components/room/widgets/context-menu/ContextMenuListItemView';
import { beforeMenuOpens, describeMenu, MenuInfo } from './pluginExtensions';
import { hasHooks } from './pluginHooks';
import { PluginPanel, PluginSettingsTab, setSettingsTabOpen, sortByOrder, usePluginParts } from './pluginParts';
import { reportPluginError } from './pluginRuntime';
import { PluginScopeContext, publicParts } from './publicParts';

/** Draws one part of a plugin. An error removes only this part and counts for the plugin. */
const PluginPanelView: FC<{ panel: PluginPanel; kind: string; close?: () => void; frame?: (content: ReactNode) => ReactNode }> = ({
    panel,
    kind,
    close,
    frame = (content) => content
}) => {
    const { id, plugin, component: Component } = panel;
    const scope = useMemo(() => ({ plugin, windowId: id, close: close ?? (() => {}) }), [plugin, id, close]);

    return (
        <PluginScopeContext value={scope}>
            <ErrorBoundary
                fallback={null}
                onError={(error) => {
                    if (scope.plugin) reportPluginError(scope.plugin, `the ${kind} ${id}`, error);
                }}
            >
                <Suspense fallback={frame(<publicParts.LoadingSpinner />)}>{frame(<Component />)}</Suspense>
            </ErrorBoundary>
        </PluginScopeContext>
    );
};

const PLACE_STYLES: Record<ScreenPlace, CSSProperties> = {
    purse: { display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4, marginTop: 4, pointerEvents: 'auto' },
    room: { position: 'absolute', top: 10, left: 10, display: 'flex', flexDirection: 'column', gap: 4, pointerEvents: 'auto', zIndex: 20 },
    'hotel-view': { position: 'absolute', top: 10, left: 10, display: 'flex', flexDirection: 'column', gap: 4, pointerEvents: 'auto', zIndex: 20 }
};

/** The small parts that plugins put in one fixed place. Without such parts it draws nothing. */
export const PluginScreenPartsView: FC<{ place: ScreenPlace }> = ({ place }) => {
    const parts = usePluginParts((state) => state.screenParts);
    const list = useMemo(() => sortByOrder(Object.values(parts).filter((part) => part.place === place)), [parts, place]);

    if (!list.length) return null;

    return (
        <div data-volt-plugin-place={place} style={PLACE_STYLES[place]}>
            {list.map((part) => (
                <div key={`${part.id}:${part.plugin.run}`} data-volt-plugin={part.pluginId}>
                    <PluginPanelView panel={part} kind="screen part" />
                </div>
            ))}
        </div>
    );
};

export interface PluginMenuItem {
    id: string;
    label: string;
    icon?: string;
    onClick: () => void;
}

/** The plugin entries of the menu that Volt shows for this object, in order. */
export const usePluginMenuItems = (info: MenuInfo | null): PluginMenuItem[] => {
    const entries = usePluginParts((state) => state.menuEntries);
    const hasEntries = Object.keys(entries).length > 0;
    // Without a plugin entry there is nothing to ask, so Volt does not read the object for plugins at all.
    const menu = useMemo(() => (hasEntries ? describeMenu(info) : null), [hasEntries, info]);

    return useMemo(() => {
        if (!menu) return [];

        return sortByOrder(Object.values(entries).filter((entry) => entry.menu === menu.menu))
            .filter((entry) => entry.isVisible(menu.target))
            .map((entry) => ({ id: entry.id, label: entry.label, icon: entry.icon, onClick: () => entry.onClick(menu.target) }));
    }, [entries, menu]);
};

/** Plugin entries in a menu of the room. They look like the entries of Volt, and a click closes the menu. */
export const PluginMenuItemsView: FC<{ info: MenuInfo; onClose: () => void }> = ({ info, onClose }) => {
    const items = usePluginMenuItems(info);

    return (
        <>
            {items.map((item) => (
                <ContextMenuListItemView
                    key={item.id}
                    data-volt-plugin-entry={item.id}
                    onClick={() => {
                        item.onClick();
                        onClose();
                    }}
                >
                    {item.label}
                </ContextMenuListItemView>
            ))}
        </>
    );
};

/** Plugin entries in the "me" menu. */
export const PluginMeMenuItemsView: FC<{ onClose: () => void }> = ({ onClose }) => {
    const items = usePluginMenuItems('me');

    return (
        <>
            {items.map((item) => (
                <div
                    key={item.id}
                    className="tbme-item"
                    data-volt-plugin-entry={item.id}
                    onClick={() => {
                        onClose();
                        item.onClick();
                    }}
                >
                    {item.icon ? <img alt="" src={item.icon} style={{ maxWidth: 40, maxHeight: 40, objectFit: 'contain' }} /> : <span className="volt-icon" />}
                    <span>{item.label}</span>
                </div>
            ))}
        </>
    );
};

/**
 * Shows a menu only when no `menu.open` hook cancelled it. Without hooks it shows the menu at once.
 * `of` names the menus it guards: the menu of an avatar, or the furni panel.
 */
export const PluginMenuGate: FC<{ info: unknown; of: 'avatar' | 'furni'; onCancel?: () => void; children: ReactNode }> = ({ info, of, onCancel, children }) => {
    const [answer, setAnswer] = useState<{ info: unknown; show: boolean } | null>(null);
    const cancel = useRef(onCancel);

    cancel.current = onCancel;
    const menu = useMemo(() => describeMenu(info), [info]);
    const isHooked = !!menu && (menu.menu === 'furni') === (of === 'furni') && hasHooks('menu.open');

    useLayoutEffect(() => {
        if (!isHooked) return;

        let isCurrent = true;

        beforeMenuOpens(menu, (show) => {
            if (!isCurrent) return;

            setAnswer({ info, show });

            // The owner of the menu holds its open state, so it hears that the menu never opened.
            if (!show) cancel.current?.();
        });

        return () => {
            isCurrent = false;
        };
    }, [isHooked, menu, info]);

    if (!isHooked) return children;

    return answer?.info === info && answer.show ? children : null;
};

export const usePluginRoomTools = () => {
    const tools = usePluginParts((state) => state.roomTools);

    return useMemo(() => sortByOrder(Object.values(tools)), [tools]);
};

export const usePluginSettingsTabs = () => {
    const tabs = usePluginParts((state) => state.settingsTabs);

    return useMemo(() => sortByOrder(Object.values(tabs)), [tabs]);
};

export const openPluginSettings = (id: string) => setSettingsTabOpen(id, true);

const PluginSettingsWindowView: FC<{ tab: PluginSettingsTab }> = ({ tab }) => {
    const close = useMemo(() => () => setSettingsTabOpen(tab.id, false), [tab.id]);

    return (
        <PluginPanelView
            close={close}
            frame={(content) => (
                <publicParts.Window title={tab.label} width={300}>
                    {content}
                </publicParts.Window>
            )}
            kind="settings tab"
            panel={tab}
        />
    );
};

/** The open settings pages of plugins, each in a Volt window. */
export const PluginSettingsWindowsView: FC<{}> = () => {
    const tabs = usePluginSettingsTabs();

    return (
        <>
            {tabs.map((tab) => tab.isOpen && <PluginSettingsWindowView key={`${tab.id}:${tab.plugin.run}`} tab={tab} />)}
        </>
    );
};
