import { AddLinkEventTracker, ILinkEventTracker, RemoveLinkEventTracker, VoltLogger } from '@volt/renderer';
import { FC, useEffect } from 'react';
import { GetConfigurationValue } from '../../api';
import { HabboPageContent, useHabboPagesStore } from '../../state';
import { resetStores } from '../../state/resetStores';

const NEW_LINE_REGEX = /\n\r|\n|\r/gm;

const openPage = async (path: string) => {
    const store = useHabboPagesStore.getState();
    const request = new AbortController();
    store.replaceRequest(request);
    const url = GetConfigurationValue<string>('habbopages.url') + path;

    try {
        const response = await fetch(url, { signal: request.signal });

        if (!response.ok) throw new Error(response.statusText);

        const splitData = (await response.text()).split(NEW_LINE_REGEX);
        const line = (splitData.shift() ?? '').split('|');
        let dimensions: HabboPageContent['dimensions'] = null;

        if (line[1] && line[1].split(';').length === 2) {
            const [width, height] = line[1].split(';').map((value) => parseInt(value, 10));

            if (Number.isFinite(width) && width > 0 && Number.isFinite(height) && height > 0) dimensions = { width, height };
        }

        if (useHabboPagesStore.getState().request === request && !request.signal.aborted) store.setPage({ dimensions, header: line[0], markup: splitData.join('\n') });
    } catch (error) {
        if (request.signal.aborted) return;
        VoltLogger.error(`Failed to fetch ${url}`);
    }
};

/** Work the Habbo pages viewer does for others: the `habbopages/<path>` link and the page fetch. It runs also when a theme replaces the viewer. */
export const HabboPagesJobs: FC<{}> = () => {
    useEffect(() => {
        const linkTracker: ILinkEventTracker = {
            linkReceived: (url: string) => {
                const path = url.slice('habbopages/'.length);

                if (!path) return;

                openPage(path);
            },
            eventUrlPrefix: 'habbopages/'
        };

        AddLinkEventTracker(linkTracker);

        return () => {
            useHabboPagesStore.getState().replaceRequest(null);
            RemoveLinkEventTracker(linkTracker);
        };
    }, []);

    useEffect(() => () => resetStores(useHabboPagesStore), []);

    return null;
};
