import { ComponentType, CSSProperties, FC, HTMLAttributes, MouseEvent as ReactMouseEvent, ReactNode, Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ErrorBoundary } from 'react-error-boundary';
import { RoomObjectCategory, RoomObjectType } from '@volt/renderer';
import type { ChatNameTarget, MenuName, MenuTargets, PluginHookValues, RoomAvatar, ScreenPlace, ScreenPlaceProps } from '../../packages/plugin-sdk';
import { AddAnimationTickerCallback, GetRoomObjectBounds, GetRoomSession, type IChatEntry } from '../api';
import { ContextMenuHeaderView } from '../components/room/widgets/context-menu/ContextMenuHeaderView';
import { ContextMenuListItemView } from '../components/room/widgets/context-menu/ContextMenuListItemView';
import { useRoomUserListSnapshot } from '../hooks/session/useSessionSnapshots';
import { beforeMenuOpens, describeAvatar, DescribedMenu, describeInfoStand, describeMenu, MenuInfo } from './pluginExtensions';
import { hasHooks } from './pluginHooks';
import { PluginPanel, PluginSettingsTab, setSettingsTabOpen, sortByOrder, usePluginParts } from './pluginParts';
import { reportPluginError } from './pluginRuntime';
import { PluginScopeContext, publicParts } from './publicParts';

/** Draws one part of a plugin. An error removes only this part and counts for the plugin, unless `onError` takes it. */
const PluginPanelView: FC<{
    panel: PluginPanel;
    kind: string;
    props?: object;
    close?: () => void;
    frame?: (content: ReactNode) => ReactNode;
    onError?: (error: unknown) => void;
}> = ({ panel, kind, props, close, frame = (content) => content, onError }) => {
    const { id, plugin } = panel;
    const Component = panel.component as ComponentType<object>;
    const scope = useMemo(() => ({ plugin, windowId: id, close: close ?? (() => {}) }), [plugin, id, close]);

    return (
        <PluginScopeContext value={scope}>
            <ErrorBoundary
                fallback={null}
                onError={(error) => {
                    if (onError) onError(error);
                    else if (scope.plugin) reportPluginError(scope.plugin, `the ${kind} ${id}`, error);
                    // A part that can close closes, so the player can open it again and get a new try.
                    close?.();
                }}
            >
                <Suspense fallback={frame(<publicParts.LoadingSpinner />)}>{frame(<Component {...props} />)}</Suspense>
            </ErrorBoundary>
        </PluginScopeContext>
    );
};

const INFOSTAND_PLACE_STYLE: CSSProperties = { display: 'flex', flexDirection: 'column', gap: 4, padding: '4px 0', pointerEvents: 'auto' };

const PLACE_STYLES: Record<ScreenPlace, CSSProperties> = {
    purse: { display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4, marginTop: 4, pointerEvents: 'auto' },
    room: { position: 'absolute', top: 10, left: 10, display: 'flex', flexDirection: 'column', gap: 4, pointerEvents: 'auto', zIndex: 20 },
    'hotel-view': { position: 'absolute', top: 10, left: 10, display: 'flex', flexDirection: 'column', gap: 4, pointerEvents: 'auto', zIndex: 20 },
    // Out of the flow of the chat bar. Only the parts take the pointer, so the room stays clickable around them.
    'chat-field': { position: 'absolute', left: 0, right: 0, bottom: '100%', display: 'flex', flexDirection: 'column', pointerEvents: 'none', zIndex: 1 },
    messenger: { position: 'absolute', left: 0, right: 0, bottom: '100%', display: 'flex', flexDirection: 'column', pointerEvents: 'none', zIndex: 1 },
    'user-infostand': INFOSTAND_PLACE_STYLE,
    'own-avatar-infostand': INFOSTAND_PLACE_STYLE,
    'pet-infostand': INFOSTAND_PLACE_STYLE,
    'bot-infostand': INFOSTAND_PLACE_STYLE,
    'furni-infostand': INFOSTAND_PLACE_STYLE,
    avatar: { position: 'absolute', left: 0, top: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, visibility: 'hidden' }
};

const PART_STYLE: CSSProperties = { pointerEvents: 'auto' };

/** The small parts that plugins put in one fixed place. Without such parts it draws nothing. */
export const PluginScreenPartsView = <P extends ScreenPlace>({ place, ...props }: { place: P } & ScreenPlaceProps[P]) => {
    const parts = usePluginParts((state) => state.screenParts);
    const list = useMemo(() => sortByOrder(Object.values(parts).filter((part) => part.place === place)), [parts, place]);

    if (!list.length) return null;

    return (
        <div data-volt-plugin-place={place} style={PLACE_STYLES[place]}>
            {list.map((part) => (
                <div key={`${part.id}:${part.plugin.run}`} data-volt-plugin={part.pluginId} style={PART_STYLE}>
                    <PluginPanelView panel={part} kind="screen part" props={props} />
                </div>
            ))}
        </div>
    );
};

/** The room box of an avatar has room for a hat above the head, so a part stands this much into it, as the menu of an avatar does. */
const TALL_AVATAR_OFFSET = 15;

const avatarKey = (avatar: RoomAvatar) => `${avatar.kind}:${avatar.id}:${avatar.roomIndex}`;

const partKey = (part: PluginPanel) => `${part.id}:${part.plugin.run}`;

/** Keeps the target of an avatar whose fields did not change, so its parts do not draw again. */
const useAvatarTargets = () => {
    const users = useRoomUserListSnapshot();
    const last = useRef(new Map<string, RoomAvatar>());

    return useMemo(() => {
        const next = new Map<string, RoomAvatar>();

        for (const user of users) {
            const fresh = describeAvatar(user);

            if (!fresh) continue;

            const key = avatarKey(fresh);
            const old = last.current.get(key);
            const isSame = old && old.name === fresh.name && old.isOwn === fresh.isOwn;

            next.set(key, isSame ? old : fresh);
        }

        last.current = next;

        return [...next.values()];
    }, [users]);
};

/**
 * The parts above each avatar. One ticker moves them all and writes the place to the page, so a step of an avatar draws
 * no React part again. A part that fails for one avatar goes away for all avatars and counts once for its plugin.
 */
const AvatarPartsLayer: FC<{ parts: PluginPanel[] }> = ({ parts }) => {
    const avatars = useAvatarTargets();
    const elements = useRef(new Map<number, { element: HTMLDivElement; transform: string; isVisible: boolean }>());
    const reported = useRef(new Set<string>());
    const [failed, setFailed] = useState<ReadonlySet<string>>(() => new Set());
    const shown = useMemo(() => parts.filter((part) => !failed.has(partKey(part))), [parts, failed]);

    const fail = useCallback((part: PluginPanel, error: unknown) => {
        const key = partKey(part);

        if (reported.current.has(key)) return;

        reported.current.add(key);
        reportPluginError(part.plugin, `the screen part ${part.id}`, error);
        setFailed((old) => new Set(old).add(key));
    }, []);

    useEffect(
        () =>
            AddAnimationTickerCallback(() => {
                const roomId = GetRoomSession()?.roomId;

                for (const [roomIndex, place] of elements.current) {
                    const bounds = roomId === undefined ? null : GetRoomObjectBounds(roomId, roomIndex, RoomObjectCategory.UNIT);

                    if (!!bounds !== place.isVisible) {
                        place.isVisible = !!bounds;
                        place.element.style.visibility = bounds ? 'visible' : 'hidden';
                    }

                    if (!bounds) continue;

                    const top = bounds.y + (bounds.height > 50 ? TALL_AVATAR_OFFSET : 0);
                    const transform = `translate(${Math.round(bounds.x + bounds.width / 2)}px, ${top}px) translate(-50%, -100%)`;

                    if (transform === place.transform) continue;

                    place.transform = transform;
                    place.element.style.transform = transform;
                }
            }),
        []
    );

    if (!shown.length) return null;

    return (
        <div data-volt-plugin-place="avatar" style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
            {avatars.map((avatar) => (
                <div
                    key={avatarKey(avatar)}
                    data-volt-avatar={avatar.roomIndex}
                    style={PLACE_STYLES.avatar}
                    ref={(element) => {
                        const place = { element, transform: '', isVisible: false };

                        elements.current.set(avatar.roomIndex, place);

                        return () => {
                            if (elements.current.get(avatar.roomIndex) === place) elements.current.delete(avatar.roomIndex);
                        };
                    }}
                >
                    {shown.map((part) => (
                        <div key={partKey(part)} data-volt-plugin={part.pluginId}>
                            <PluginPanelView panel={part} kind="screen part" props={{ target: avatar }} onError={(error) => fail(part, error)} />
                        </div>
                    ))}
                </div>
            ))}
        </div>
    );
};

/** The parts that plugins draw above each avatar in the room. Without such parts it draws nothing and runs no ticker. */
export const PluginAvatarPartsView: FC = () => {
    const parts = usePluginParts((state) => state.screenParts);
    const list = useMemo(() => sortByOrder(Object.values(parts).filter((part) => part.place === 'avatar')), [parts]);

    return list.length ? <AvatarPartsLayer parts={list} /> : null;
};

/** The small parts of plugins at the bottom of the info stand of an object in the room. */
export const PluginInfoStandPartsView: FC<{ info: unknown; className?: string }> = ({ info, className }) => {
    const hasParts = usePluginParts((state) => Object.keys(state.screenParts).length > 0);
    const infoStand = useMemo(() => (hasParts ? describeInfoStand(info) : null), [hasParts, info]);

    if (!infoStand || infoStand.menu === 'me') return null;

    const parts = <PluginScreenPartsView place={infoStand.menu as ScreenPlace} target={infoStand.target as never} />;

    return className ? <div className={`${className} empty:hidden`}>{parts}</div> : parts;
};

export interface PluginMenuItem {
    id: string;
    label: string;
    icon?: string;
    onClick: () => void;
}

const useMenuItems = (menu: DescribedMenu | null): PluginMenuItem[] => {
    const entries = usePluginParts((state) => state.menuEntries);

    return useMemo(() => {
        if (!menu) return [];

        return sortByOrder(Object.values(entries).filter((entry) => entry.menu === menu.menu))
            .filter((entry) => entry.isVisible(menu.target))
            .map((entry) => ({ id: entry.id, label: entry.label, icon: entry.icon, onClick: () => entry.onClick(menu.target) }));
    }, [entries, menu]);
};

// Without a plugin entry there is nothing to ask, so Volt does not read the object for plugins at all.
const useHasMenuEntries = () => usePluginParts((state) => Object.keys(state.menuEntries).length > 0);

/** The plugin entries of the menu that Volt shows for this object, in order. */
export const usePluginMenuItems = (info: MenuInfo | null): PluginMenuItem[] => {
    const hasEntries = useHasMenuEntries();

    return useMenuItems(useMemo(() => (hasEntries ? describeMenu(info) : null), [hasEntries, info]));
};

/** The plugin buttons of the info stand of an object in the room, in order. */
export const usePluginInfoStandItems = (info: unknown): PluginMenuItem[] => {
    const hasEntries = useHasMenuEntries();

    return useMenuItems(useMemo(() => (hasEntries ? describeInfoStand(info) : null), [hasEntries, info]));
};

/** The plugin entries of a menu outside the room, for a target that the caller keeps with `useMemo`. */
export const usePluginMenu = <M extends MenuName>(menu: M, target: MenuTargets[M] | null): PluginMenuItem[] =>
    useMenuItems(useMemo(() => (target ? ({ menu, target: Object.freeze({ ...target }) } as unknown as DescribedMenu) : null), [menu, target]));

/** Plugin buttons in the look of the black info stand buttons. Without items it draws nothing. */
export const PluginInfoStandButtonsView: FC<{ info: unknown }> = ({ info }) => {
    const items = usePluginInfoStandItems(info);

    if (!items.length) return null;

    return (
        <div className="volt-infostand-actions volt-infostand-actions--tight pointer-events-auto">
            {items.map((item) => (
                <button key={item.id} type="button" className="habbo-btn-black" data-volt-plugin-entry={item.id} onClick={item.onClick}>
                    {item.label}
                </button>
            ))}
        </div>
    );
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
    const isHooked = !!menu && menu.menu !== 'me' && (menu.menu === 'furni-infostand') === (of === 'furni') && hasHooks('menu.open');

    useLayoutEffect(() => {
        if (!isHooked) return;

        let isCurrent = true;

        beforeMenuOpens(menu as PluginHookValues['menu.open'], (show) => {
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

/** True while a plugin has an entry in this menu, so Volt knows to open it on a right click. */
export const useHasPluginMenu = (menu: MenuName) => usePluginParts((state) => Object.values(state.menuEntries).some((entry) => entry.menu === menu));

export interface PluginMenuAt<M extends MenuName> {
    x: number;
    y: number;
    target: MenuTargets[M];
}

const MENU_EDGE = 4;

/** A menu at a point of the screen with the plugin entries of one menu, in the look of the menus of the room. A click outside closes it. */
export const PluginMenuPopoverView = <M extends MenuName>({ menu, at, title, onClose }: { menu: M; at: PluginMenuAt<M>; title: string; onClose: () => void }) => {
    const items = usePluginMenu(menu, at.target);
    const elementRef = useRef<HTMLDivElement>(null);
    const [position, setPosition] = useState<{ left: number; top: number } | null>(null);

    useLayoutEffect(() => {
        const element = elementRef.current;

        if (!element) return;

        setPosition({
            left: Math.max(MENU_EDGE, Math.min(at.x, window.innerWidth - element.offsetWidth - MENU_EDGE)),
            top: Math.max(MENU_EDGE, Math.min(at.y, window.innerHeight - element.offsetHeight - MENU_EDGE))
        });
    }, [at, items.length]);

    useEffect(() => {
        const outside = (event: PointerEvent) => {
            if (!elementRef.current?.contains(event.target as Node)) onClose();
        };
        const key = (event: KeyboardEvent) => event.key === 'Escape' && !event.defaultPrevented && onClose();

        window.addEventListener('pointerdown', outside, true);
        window.addEventListener('keydown', key);
        window.addEventListener('resize', onClose);

        return () => {
            window.removeEventListener('pointerdown', outside, true);
            window.removeEventListener('keydown', key);
            window.removeEventListener('resize', onClose);
        };
    }, [onClose]);

    if (!items.length) return null;

    return createPortal(
        <div
            ref={elementRef}
            className={`volt-context-menu ${position ? 'visible' : 'invisible'}`}
            data-volt-part="menu"
            data-volt-plugin-menu={menu}
            style={{ position: 'fixed', zIndex: 1000, left: position?.left ?? at.x, top: position?.top ?? at.y }}
        >
            <ContextMenuHeaderView>{title}</ContextMenuHeaderView>
            {items.map((item) => (
                <ContextMenuListItemView
                    key={item.id}
                    data-volt-plugin-entry={item.id}
                    onClick={() => {
                        onClose();
                        item.onClick();
                    }}
                >
                    {item.label}
                </ContextMenuListItemView>
            ))}
        </div>,
        document.body
    );
};

const LONG_PRESS_MS = 500;
/** A finger that moves further than this scrolls, so it is no long press. */
const LONG_PRESS_SLOP = 10;

/**
 * The plugin menu of one menu name. `bind(target)` gives the handlers for the element of the target: a right click, and a long press
 * of a finger or a pen. The long press has its own timer, because Safari on iOS sends no `contextmenu` event. A long press that
 * opened the menu swallows the tap that follows it. `bind` gives no handlers while no plugin has an entry in the menu, so the
 * browser keeps its own menu. `open` opens the menu from another event, such as a tap on a name.
 */
export const usePluginContextMenu = <M extends MenuName>(menu: M) => {
    const hasEntries = useHasPluginMenu(menu);
    const [at, setAt] = useState<PluginMenuAt<M> | null>(null);
    const close = useCallback(() => setAt(null), []);
    const press = useRef<{ timer: number; x: number; y: number } | null>(null);
    const isTapSwallowed = useRef(false);

    const cancelPress = () => {
        if (press.current) window.clearTimeout(press.current.timer);

        press.current = null;
    };

    useEffect(() => cancelPress, []);

    const open = (event: ReactMouseEvent, target: MenuTargets[M]) => {
        event.preventDefault();
        event.stopPropagation();
        cancelPress();

        // A menu key can come without a pointer place, so the menu then opens at the element.
        const box = (event.currentTarget as HTMLElement).getBoundingClientRect();
        const hasPoint = Number.isFinite(event.clientX) && (event.clientX !== 0 || event.clientY !== 0);

        setAt({ x: hasPoint ? event.clientX : box.left, y: hasPoint ? event.clientY : box.bottom, target });
    };

    const bind = (target: MenuTargets[M] | null): HTMLAttributes<HTMLElement> => {
        if (!hasEntries || !target) return {};

        return {
            onContextMenu: (event) => open(event, target),
            onPointerDown: (event) => {
                isTapSwallowed.current = false;
                cancelPress();

                if (event.pointerType === 'mouse' || !event.isPrimary) return;

                const { clientX: x, clientY: y } = event;

                press.current = {
                    x,
                    y,
                    timer: window.setTimeout(() => {
                        press.current = null;
                        isTapSwallowed.current = true;
                        setAt({ x, y, target });
                    }, LONG_PRESS_MS)
                };
            },
            onPointerMove: (event) => {
                if (press.current && Math.hypot(event.clientX - press.current.x, event.clientY - press.current.y) > LONG_PRESS_SLOP) cancelPress();
            },
            onPointerUp: cancelPress,
            onPointerCancel: cancelPress,
            onClickCapture: (event) => {
                if (!isTapSwallowed.current) return;

                isTapSwallowed.current = false;
                event.preventDefault();
                event.stopPropagation();
            }
        };
    };

    return {
        bind,
        open: hasEntries ? open : undefined,
        view: at && <PluginMenuPopoverView menu={menu} at={at} title={(at.target as { name: string }).name} onClose={close} />
    };
};

/** The plain data a plugin gets for the sender of a line in the chat history. */
export const chatNameTarget = (entry: IChatEntry): ChatNameTarget => ({
    userId: entry.entityType === RoomObjectType.USER ? entry.webId : -1,
    name: entry.name,
    roomIndex: entry.entityId
});
