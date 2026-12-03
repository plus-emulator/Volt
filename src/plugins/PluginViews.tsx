import { AddLinkEventTracker, ILinkEventTracker, RemoveLinkEventTracker } from '@volt/renderer';
import { FC, KeyboardEvent, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { localizeWithFallback, NotificationBubbleType, Permission } from '../api';
import { NativeConfirmView } from '../components/notification-center/views/native/NativeConfirmView';
import { NativeSimpleAlertView } from '../components/notification-center/views/native/NativeSimpleAlertView';
import { useHasPermission, useNotificationActions } from '../hooks';
import { hotelReady, markHotelReady, PLUGIN_STATUS_LINK, PluginDialog, PluginWindow, setPluginWindowOpen, sortToolbarItems, usePluginParts } from './pluginParts';
import { escapeHtml } from './pluginExtensions';
import { reportPluginError } from './pluginRuntime';
import { PluginSettingsWindowsView } from './PluginSlots';
import { PluginStateHost } from './PluginStateHost';
import { PluginStatusView } from './PluginStatusView';
import { PluginStatusEntry, ServerLink, usePluginStatus } from './pluginStatus';
import { PluginScopeContext, publicParts } from './publicParts';

const PluginWindowView: FC<{ windowId: string; window: PluginWindow }> = ({ windowId, window }) => {
    const { pluginId, plugin, component: Component } = window;
    const scope = useMemo(() => ({ plugin, windowId, close: () => setPluginWindowOpen(windowId, () => false) }), [plugin, windowId]);

    return (
        <PluginScopeContext value={scope}>
            <ErrorBoundary
                fallback={
                    <publicParts.Window title={pluginId}>
                        <publicParts.Text>{localizeWithFallback('plugins.window.failed', 'This window stopped after an error.')}</publicParts.Text>
                    </publicParts.Window>
                }
                onError={(error) => {
                    if (scope.plugin) reportPluginError(scope.plugin, `the window ${windowId}`, error);
                }}
            >
                <Suspense
                    fallback={
                        <publicParts.Window title={pluginId}>
                            <publicParts.LoadingSpinner />
                        </publicParts.Window>
                    }
                >
                    <Component />
                </Suspense>
            </ErrorBoundary>
        </PluginScopeContext>
    );
};

const PromptField: FC<{ dialog: PluginDialog; value: string; onChange: (value: string) => void }> = ({ dialog, value, onChange }) => {
    const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
        if (event.key === 'Enter') dialog.answer(value);
        else if (event.key === 'Escape') dialog.answer(null);
    };

    return (
        <input
            autoFocus
            className="form-control form-control-sm mt-2 w-full"
            maxLength={dialog.maxLength}
            type="text"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            onKeyDown={onKeyDown}
        />
    );
};

const PluginDialogView: FC<{ dialog: PluginDialog }> = ({ dialog }) => {
    const [value, setValue] = useState(dialog.value);

    if (dialog.kind === 'alert')
        return <NativeSimpleAlertView caption={dialog.title} message={escapeHtml(dialog.message)} onClose={() => dialog.answer(null)} />;

    return (
        <NativeConfirmView
            cancelText={dialog.cancelText}
            confirmText={dialog.confirmText}
            danger={dialog.danger}
            message={dialog.message}
            stayOnTop
            title={dialog.title}
            onCancel={() => dialog.answer(dialog.kind === 'confirm' ? false : null)}
            onConfirm={() => dialog.answer(dialog.kind === 'confirm' ? true : value)}
        >
            {dialog.kind === 'prompt' && <PromptField dialog={dialog} value={value} onChange={setValue} />}
        </NativeConfirmView>
    );
};

const NOTICE_TEXTS: Partial<Record<PluginStatusEntry['state'] | ServerLink, string>> = {
    stopped: 'stopped after an error',
    failed: 'did not load',
    off: 'is off on this device',
    'no-list': 'is off: no list of server plugins came from the emulator',
    mismatch: 'is off: its server part has another messages number'
};

/** A failed start, or a server part that keeps a client part off. */
const noticeReason = (entry: PluginStatusEntry) => (NOTICE_TEXTS[entry.state] ? entry.state : entry.server && NOTICE_TEXTS[entry.server.link] ? entry.server.link : null);

const noticeText = (kind: string, id: string, reason: keyof typeof NOTICE_TEXTS) =>
    localizeWithFallback(`plugins.notice.${reason}`, `The ${kind} ${id} ${NOTICE_TEXTS[reason]}. Click to see the plugin status.`);

/** The notices for one entry, each with the key that shows it only once: one for its state, and one for each failed theme part. */
const noticesFor = (kind: string, entry: PluginStatusEntry) => {
    const reason = noticeReason(entry);
    const notices: [key: string, text: string][] = (entry.failedParts ?? []).map((partId) => [
        `${kind}:${entry.id}:part:${partId}`,
        localizeWithFallback('plugins.notice.part', `The ${kind} ${entry.id}: its part ${partId} failed, so Volt draws its own part. Click to see the plugin status.`)
    ]);

    if (reason) notices.unshift([`${kind}:${entry.id}:${reason}`, noticeText(kind, entry.id, reason)]);

    return notices;
};

/** Tells staff when a plugin or the theme fails. The bubble opens the plugin status window. */
const useStaffNotices = (isStaff: boolean) => {
    const { showSingleBubble } = useNotificationActions();
    const shown = useRef(new Set<string>());
    const { plugins, theme } = usePluginStatus();

    useEffect(() => {
        if (!isStaff) return;

        const entries = [...Object.values(plugins).map((entry) => ['plugin', entry] as const), ...(theme ? [['theme', theme] as const] : [])];

        for (const [key, text] of entries.flatMap(([kind, entry]) => noticesFor(kind, entry))) {
            if (shown.current.has(key)) continue;

            shown.current.add(key);
            hotelReady.then(() => showSingleBubble(text, NotificationBubbleType.INFO, null, PLUGIN_STATUS_LINK));
        }
    }, [isStaff, plugins, theme, showSingleBubble]);
};

/** Draws the open plugin windows and dialogs, and the plugin status window for staff. Plugins start once this view is on screen. */
export const PluginWindowsView: FC<{}> = () => {
    const windows = usePluginParts((state) => state.windows);
    const dialogs = usePluginParts((state) => state.dialogs);
    const isStatusOpen = usePluginParts((state) => state.isStatusOpen);
    const isStaff = useHasPermission(Permission.ModerationTool);
    // Plugins and theme code read the values that the host keeps.
    const needsState = usePluginStatus((state) => state.theme !== null || Object.keys(state.plugins).length > 0);

    useEffect(() => markHotelReady(), []);

    useEffect(() => {
        if (!isStaff) return;

        const tracker: ILinkEventTracker = {
            eventUrlPrefix: PLUGIN_STATUS_LINK,
            linkReceived: () => usePluginParts.setState((state) => ({ isStatusOpen: !state.isStatusOpen }))
        };

        AddLinkEventTracker(tracker);

        return () => RemoveLinkEventTracker(tracker);
    }, [isStaff]);

    useStaffNotices(isStaff);

    return (
        <>
            {needsState && (
                <Suspense fallback={null}>
                    <PluginStateHost />
                </Suspense>
            )}
            {Object.entries(windows).map(([windowId, window]) => window.isOpen && <PluginWindowView key={`${windowId}:${window.plugin.run}`} windowId={windowId} window={window} />)}
            <PluginSettingsWindowsView />
            {dialogs.map((dialog) => (
                <PluginDialogView key={dialog.key} dialog={dialog} />
            ))}
            {isStaff && isStatusOpen && <PluginStatusView onClose={() => usePluginParts.setState({ isStatusOpen: false })} />}
        </>
    );
};

export const usePluginToolbarItems = () => {
    const items = usePluginParts((state) => state.toolbarItems);

    return useMemo(() => sortToolbarItems(items), [items]);
};
