import { definePlugin } from 'volt-plugin-sdk';
import { claimableTiers, type ClaimResult, isCurrentSeason, type PassState, type Season } from './pass';
import { PassWindow } from './PassWindow';
import { PurseBar } from './PurseBar';
import './style.css';

/** The client part of the battle pass. The server part keeps the points and gives the rewards; this part only shows them. */
export default definePlugin({
    activate(volt) {
        const season = volt.store<Season | null>(null);
        const pass = volt.store<PassState | null>(null);
        const claiming = volt.store<number | null>(null);

        const button = volt.toolbar.add({
            id: 'battlepass.button',
            icon: volt.asset('img/icon.png'),
            label: 'battlepass.title',
            onClick: () => volt.windows.toggle('battlepass.main')
        });

        const showBadge = () => {
            const current = season.get();
            const state = pass.get();

            button.setBadge(current && isCurrentSeason(current, state) ? claimableTiers(current, state).length : 0);
        };

        const errorText = (code: string) => {
            const key = `battlepass.error.${code}`;
            const text = volt.text(key);

            return text === key ? volt.text('battlepass.error.other') : text;
        };

        // #region request
        /** The server part checks the claim and gives the reward once. It sends the new state before its answer. */
        const claim = async (level: number) => {
            if (claiming.get() !== null) return;

            claiming.set(level);

            try {
                const result = await volt.messages.request<ClaimResult>('battlepass.claim', { level });

                if (result.ok) {
                    volt.sounds.play('credits');
                    volt.notifications.bubble({ message: volt.text('battlepass.claim.done', { level }), image: volt.asset('img/tier.png') });
                } else await volt.dialogs.alert({ title: volt.text('battlepass.title'), message: errorText(result.error) });
            } catch {
                await volt.dialogs.alert({ title: volt.text('battlepass.title'), message: volt.text('battlepass.error.no_answer') });
            } finally {
                claiming.set(null);
            }
        };
        // #endregion request

        const confirmAndClaim = async (level: number) => {
            if (await volt.dialogs.confirm({ title: volt.text('battlepass.title'), message: volt.text('battlepass.claim.confirm', { level }) })) await claim(level);
        };

        // #region on
        volt.messages.on<Season>('battlepass.season', (body) => {
            season.set(body);
            showBadge();
        });

        volt.messages.on<PassState>('battlepass.state', (body) => {
            const before = pass.get();

            pass.set(body);
            showBadge();

            if (before && before.seasonId === body.seasonId && body.level > before.level)
                volt.notifications.bubble({ message: volt.text('battlepass.tier_reached', { level: body.level }), image: volt.asset('img/tier.png'), link: 'battlepass/open' });
        });
        // #endregion on

        volt.windows.register('battlepass.main', () => <PassWindow volt={volt} season={season} pass={pass} claiming={claiming} claim={confirmAndClaim} />);
        volt.screen.add({ id: 'battlepass.purse', place: 'purse', component: () => <PurseBar volt={volt} season={season} pass={pass} /> });
        volt.links.register('battlepass/open', () => volt.windows.open('battlepass.main'));

        // `:battlepass-claim 2` asks for tier 2 without the window, so the refusal of the server part can be seen.
        volt.chat.registerCommand(':battlepass-claim', (args) => {
            const level = Number(args[0]);

            if (Number.isInteger(level) && level > 0) void claim(level);
        });
    }
});
