import { definePlugin, Place, Text, Window } from 'volt-plugin-sdk';

/** Tries to take the chat field and the friend bar into a hidden place. Only a theme takes a place, so both stay where they are. */
export default definePlugin({
    activate(volt) {
        volt.toolbar.add({ id: 'faultplace.button', icon: volt.asset('icon.png'), label: 'Fault: place', onClick: () => volt.windows.toggle('faultplace.main') });
        volt.windows.register('faultplace.main', () => (
            <Window title="Fault: place">
                <Text>This window holds hidden places for the chat field and the friend bar.</Text>
                <Place name="toolbar.chat-field" style={{ display: 'none' }} />
                <Place name="toolbar.friend-bar" style={{ display: 'none' }} />
            </Window>
        ));
        volt.windows.open('faultplace.main');
    }
});
