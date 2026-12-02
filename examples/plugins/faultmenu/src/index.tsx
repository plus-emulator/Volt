import { definePlugin } from 'volt-plugin-sdk';

/** A menu entry, a chat command and a screen part that fail. Each error removes only that part or call, and counts for the plugin. */
export default definePlugin({
    activate(volt) {
        volt.menus.add({
            id: 'faultmenu.entry',
            menu: 'me',
            label: 'Fault: menu',
            icon: volt.asset('icon.png'),
            onClick: () => {
                throw new Error('faultmenu throws in its menu entry');
            }
        });
        volt.chat.registerCommand(':faultmenu-throw', () => {
            throw new Error('faultmenu throws in its chat command');
        });
        volt.screen.add({
            id: 'faultmenu.part',
            place: 'hotel-view',
            component: () => {
                throw new Error('faultmenu throws while its screen part draws');
            }
        });
    }
});
