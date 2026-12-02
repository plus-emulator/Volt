import { FC, KeyboardEvent, Suspense, useEffect, useMemo, useState } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { localizeWithFallback } from '../api';
import { NativeConfirmView } from '../components/notification-center/views/native/NativeConfirmView';
import { NativeSimpleAlertView } from '../components/notification-center/views/native/NativeSimpleAlertView';
import { markHotelReady, PluginDialog, PluginWindow, setPluginWindowOpen, sortToolbarItems, usePluginParts } from './pluginParts';
import { getPlugin, reportPluginError } from './pluginRuntime';
import { PluginScopeContext, publicParts } from './publicParts';

const { Window, Text, LoadingSpinner } = publicParts;

const PluginWindowView: FC<{ windowId: string; window: PluginWindow }> = ({ windowId, window }) => {
    const { pluginId, component: Component } = window;
    const scope = useMemo(() => ({ plugin: getPlugin(pluginId) ?? null, windowId, close: () => setPluginWindowOpen(windowId, () => false) }), [pluginId, windowId]);

    return (
        <PluginScopeContext value={scope}>
            <ErrorBoundary
                fallback={
                    <Window title={pluginId}>
                        <Text>{localizeWithFallback('plugins.window.failed', 'This window stopped after an error.')}</Text>
                    </Window>
                }
                onError={(error) => {
                    if (scope.plugin) reportPluginError(scope.plugin, `the window ${windowId}`, error);
                }}
            >
                <Suspense
                    fallback={
                        <Window title={pluginId}>
                            <LoadingSpinner />
                        </Window>
                    }
                >
                    <Component />
                </Suspense>
            </ErrorBoundary>
        </PluginScopeContext>
    );
};

/** A message from a plugin is plain text, never HTML. */
const escapeHtml = (text: string) => text.replace(/[&<>"']/g, (character) => `&#${character.charCodeAt(0)};`);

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
            title={dialog.title}
            onCancel={() => dialog.answer(dialog.kind === 'confirm' ? false : null)}
            onConfirm={() => dialog.answer(dialog.kind === 'confirm' ? true : value)}
        >
            {dialog.kind === 'prompt' && <PromptField dialog={dialog} value={value} onChange={setValue} />}
        </NativeConfirmView>
    );
};

/** Draws the open plugin windows and dialogs. Plugins start once this view is on screen. */
export const PluginWindowsView: FC<{}> = () => {
    const windows = usePluginParts((state) => state.windows);
    const dialogs = usePluginParts((state) => state.dialogs);

    useEffect(() => markHotelReady(), []);

    return (
        <>
            {Object.entries(windows).map(([windowId, window]) => window.isOpen && <PluginWindowView key={windowId} windowId={windowId} window={window} />)}
            {dialogs.map((dialog) => (
                <PluginDialogView key={dialog.key} dialog={dialog} />
            ))}
        </>
    );
};

export const usePluginToolbarItems = () => {
    const items = usePluginParts((state) => state.toolbarItems);

    return useMemo(() => sortToolbarItems(items), [items]);
};
