import { ReactNode, Suspense, useLayoutEffect, useSyncExternalStore } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { useStore } from 'zustand';
import { createStore, StoreApi } from 'zustand/vanilla';

type SourceHook<T> = () => T;

interface SharedHookResource<T> {
    Host: () => null;
    /** The hook threw. Its readers go on with the last state, or an empty one, instead of waiting for ever. */
    fail(): void;
    ready: boolean;
    readyPromise: Promise<void>;
    request(): void;
    store: StoreApi<T>;
}

const resources = new WeakMap<SourceHook<unknown>, SharedHookResource<unknown>>();
const requestedResources = new Set<SharedHookResource<unknown>>();
const registryListeners = new Set<() => void>();
let registryVersion = 0;
let notificationQueued = false;

const emitRegistryChange = () => {
    notificationQueued = false;
    registryVersion++;
    registryListeners.forEach((listener) => listener());
};

const queueRegistryChange = () => {
    if (notificationQueued) return;

    notificationQueued = true;
    queueMicrotask(emitRegistryChange);
};

const subscribeRegistry = (listener: () => void) => {
    registryListeners.add(listener);

    return () => registryListeners.delete(listener);
};

const getRegistrySnapshot = () => registryVersion;

const createSharedHookResource = <T,>(useSourceHook: SourceHook<T>): SharedHookResource<T> => {
    let resolveReady: () => void;
    const readyPromise = new Promise<void>((resolve) => {
        resolveReady = resolve;
    });
    const store = createStore<T>(() => ({}) as T);
    const markReady = () => {
        if (resource.ready) return;

        resource.ready = true;
        resolveReady();
        // Readiness changes the registry as well as the promise. Notify
        // its external-store subscribers so dependent hosts can render
        // together, without a Suspense retry delay for each boot layer.
        queueRegistryChange();
    };
    const resource: SharedHookResource<T> = {
        Host: null,
        fail: markReady,
        ready: false,
        readyPromise,
        request: () => {
            if (requestedResources.has(resource as SharedHookResource<unknown>)) return;

            requestedResources.add(resource as SharedHookResource<unknown>);
            queueRegistryChange();
        },
        store
    };

    const SharedHookHost = () => {
        const snapshot = useSourceHook();

        useLayoutEffect(() => {
            store.setState(snapshot, true);
            markReady();
        }, [snapshot]);

        return null;
    };
    resource.Host = SharedHookHost;

    return resource;
};

const getSharedHookResource = <T,>(useSourceHook: SourceHook<T>): SharedHookResource<T> => {
    let resource = resources.get(useSourceHook as SourceHook<unknown>) as SharedHookResource<T>;

    if (!resource) {
        resource = createSharedHookResource(useSourceHook);
        resources.set(useSourceHook as SourceHook<unknown>, resource as SharedHookResource<unknown>);
    }

    return resource;
};

/**
 * Register a shared source while its module is evaluated. The registry can
 * then mount the source before a feature consumes it, avoiding a full-app
 * Suspense fallback when that feature is opened for the first time.
 */
export const registerSharedHook = <T,>(useSourceHook: SourceHook<T>) => {
    getSharedHookResource(useSourceHook).request();
};

export const useSharedHook = <T,>(useSourceHook: SourceHook<T>): T => {
    if (typeof useSourceHook !== 'function') throw new TypeError('useSharedHook needs a hook function');

    const resource = getSharedHookResource(useSourceHook);

    resource.request();

    if (!resource.ready) throw resource.readyPromise;

    return useStore(resource.store);
};

export const SharedHookRegistry = ({ children, fallback = null }: { children: ReactNode; fallback?: ReactNode }) => {
    useSyncExternalStore(subscribeRegistry, getRegistrySnapshot, getRegistrySnapshot);

    return (
        <>
            {[...requestedResources].map((resource, index) => {
                const Host = resource.Host;

                // A theme or plugin can share its own hook, so each one has its own guard: an error stays inside that hook.
                return (
                    <ErrorBoundary
                        fallback={null}
                        key={index}
                        onError={(error) => {
                            console.error('[shared hooks] a shared hook stopped after an error', error);
                            resource.fail();
                        }}
                    >
                        <Suspense fallback={null}>
                            <Host />
                        </Suspense>
                    </ErrorBoundary>
                );
            })}
            <Suspense fallback={fallback}>{children}</Suspense>
        </>
    );
};
