import { createContext, FC, Suspense, useContext, useEffect, useMemo } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import type { ButtonProps, ProgressBarProps, TextProps, WindowProps } from '../../packages/plugin-sdk';
import { localizeWithFallback } from '../api';
import { Button, LayoutLoadingSpinnerView, LayoutProgressBar, Text, VoltCardContentView, VoltCardHeaderView, VoltCardView } from '../common';
import { Place } from '../shell/namedPlaces';
import { markHotelReady, PluginWindow, setPluginWindowOpen, sortToolbarItems, usePluginParts } from './pluginParts';

interface PluginScope {
    pluginId: string;
    windowId: string;
    close: () => void;
}

const PluginScopeContext = createContext<PluginScope>({ pluginId: '', windowId: '', close: () => {} });

/** A plugin handler that throws or rejects must not break the Volt part that calls it. */
export const runPluginHandler = (pluginId: string, handler: (() => unknown) | undefined) => {
    const fail = (error: unknown) => console.error(`[plugins] ${pluginId}: a click handler failed`, error);

    try {
        const result = handler?.();

        if (result instanceof Promise) result.catch(fail);
    } catch (error) {
        fail(error);
    }
};

const PluginWindowFrame: FC<WindowProps> = ({ title, width, height, children }) => {
    const { pluginId, windowId, close } = useContext(PluginScopeContext);

    return (
        <VoltCardView uniqueKey={windowId} isResizable={false} style={{ width, height }} data-volt-plugin={pluginId}>
            <VoltCardHeaderView headerText={title} onCloseClick={close} />
            <VoltCardContentView gap={2}>{children}</VoltCardContentView>
        </VoltCardView>
    );
};

const PluginButton: FC<ButtonProps> = ({ onClick, disabled, children }) => {
    const { pluginId } = useContext(PluginScopeContext);

    return (
        <Button disabled={disabled} onClick={() => runPluginHandler(pluginId, onClick)}>
            {children}
        </Button>
    );
};

const PluginText: FC<TextProps> = ({ bold, children }) => <Text bold={bold}>{children}</Text>;

const PluginProgressBar: FC<ProgressBarProps> = ({ value, max = 100, text }) => <LayoutProgressBar progress={value} maxProgress={max} text={text} />;

/** The public interface parts of the stable API. */
export const publicParts = { Window: PluginWindowFrame, Button: PluginButton, Text: PluginText, ProgressBar: PluginProgressBar, Place };

const PluginWindowView: FC<{ windowId: string; window: PluginWindow }> = ({ windowId, window }) => {
    const { pluginId, component: Component } = window;
    const scope = useMemo(() => ({ pluginId, windowId, close: () => setPluginWindowOpen(windowId, () => false) }), [pluginId, windowId]);

    return (
        <PluginScopeContext value={scope}>
            <ErrorBoundary
                fallback={
                    <PluginWindowFrame title={pluginId}>
                        <PluginText>{localizeWithFallback('plugins.window.failed', 'This window stopped after an error.')}</PluginText>
                    </PluginWindowFrame>
                }
                onError={(error) => console.error(`[plugins] ${pluginId}: the window ${windowId} failed to draw`, error)}
            >
                <Suspense
                    fallback={
                        <PluginWindowFrame title={pluginId}>
                            <LayoutLoadingSpinnerView />
                        </PluginWindowFrame>
                    }
                >
                    <Component />
                </Suspense>
            </ErrorBoundary>
        </PluginScopeContext>
    );
};

/** Draws the open plugin windows. Plugins start once this view is on screen. */
export const PluginWindowsView: FC<{}> = () => {
    const windows = usePluginParts((state) => state.windows);

    useEffect(() => markHotelReady(), []);

    return <>{Object.entries(windows).map(([windowId, window]) => window.isOpen && <PluginWindowView key={windowId} windowId={windowId} window={window} />)}</>;
};

export const usePluginToolbarItems = () => {
    const items = usePluginParts((state) => state.toolbarItems);

    return useMemo(() => sortToolbarItems(items), [items]);
};
