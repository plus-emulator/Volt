import { definePlugin } from 'volt-plugin-sdk';
import { ClicksWindow } from './ClicksWindow';
import './style.css';

/** Wiring only: the state, the toolbar button and the window. */
export default definePlugin({
    activate(volt) {
        const clicks = volt.store(0);

        volt.toolbar.add({
            id: '__ID__.button',
            icon: volt.asset('img/icon.png'),
            label: '__ID__.title',
            onClick: () => volt.windows.toggle('__ID__.main')
        });

        volt.windows.register('__ID__.main', () => (
            <ClicksWindow count={clicks.use()} text={volt.text} onClick={() => clicks.set((count) => count + 1)} />
        ));
    }
});
