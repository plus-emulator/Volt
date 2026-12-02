import { lazy } from 'react';
import { defineTheme, type PartProps, Place, type PlaceName } from 'volt-plugin-sdk';
import { SampleToolbar } from '../../sample/src/SampleToolbar';

/** `?faultwait=<ms>` in the page address: the toolbar is ready after that time. Without it, the toolbar never gets ready. */
const waitMs = Number(new URLSearchParams(window.location.search).get('faultwait') ?? Number.NaN);

const ToolbarWithUnknownPlace = (props: PartProps['core.toolbar']) => (
    <>
        <SampleToolbar {...props} />
        <Place name={'toolbar.unknown' as PlaceName} />
    </>
);

const WaitingToolbar = lazy(
    () =>
        new Promise<{ default: typeof ToolbarWithUnknownPlace }>((resolve) => {
            if (Number.isFinite(waitMs)) window.setTimeout(() => resolve({ default: ToolbarWithUnknownPlace }), waitMs);
        })
);

export default defineTheme({
    activate(theme) {
        theme.parts.replace('core.toolbar', WaitingToolbar);
    }
});
