import { lazy } from 'react';
import { defineTheme, type PartProps } from 'volt-plugin-sdk';

/** `?faultroot=wait` in the page address: the root never gets ready. Without it, the root throws while it draws. Volt then draws its own interface. */
const mode = new URLSearchParams(window.location.search).get('faultroot');

const ThrowingRoot = (_props: PartProps['core.root']): never => {
    throw new Error('faultroot: this root always fails');
};

const WaitingRoot = lazy(() => new Promise<{ default: typeof ThrowingRoot }>(() => {}));

export default defineTheme({
    activate(theme) {
        theme.parts.replace('core.root', mode === 'wait' ? WaitingRoot : ThrowingRoot);
    }
});
