import { type ConfirmOptions, definePlugin } from 'volt-plugin-sdk';
import { messages } from './messages.gen';
import { isCurrentSeason, type PassState, type Price, readyCount, type Season, tierForSale, type Track } from './pass';
import { PassWindow } from './PassWindow';
import { PurseBar } from './PurseBar';
import './style.css';

/** The client part of the battle pass. The server part keeps the points, sells the gold pass and gives the rewards; this part only shows them. */
export default definePlugin({
    activate(volt) {
        const season = volt.store<Season | null>(null);
        const pass = volt.store<PassState | null>(null);
        /** What waits for the player or for an answer of the server part: a card such as `Gold:3`, `gold-pass` or `level`. */
        const busy = volt.store<string | null>(null);
        const title = volt.text('battlepass.title');

        const button = volt.toolbar.add({
            id: 'battlepass.button',
            icon: volt.asset('img/icon.png'),
            label: 'battlepass.title',
            onClick: () => volt.windows.toggle('battlepass.main')
        });

        const showBadge = () => {
            const current = season.get();
            const state = pass.get();

            button.setBadge(current && isCurrentSeason(current, state) ? readyCount(current, state) : 0);
        };

        const showError = async (code: string) => {
            const key = `battlepass.error.${code}`;
            const text = volt.text(key);

            await volt.dialogs.alert({ title, message: text === key ? volt.text('battlepass.error.other') : text });
        };

        // #region request
        /** The server part checks every request and answers with a code when it refuses. It sends the new state before its answer. */
        const ask = async (what: string, send: () => Promise<{ ok: boolean; error?: string }>) => {
            if (busy.get() !== null) return;

            busy.set(what);

            try {
                const answer = await send();

                if (answer.ok) volt.sounds.play('credits');
                else await showError(answer.error ?? 'other');
            } catch {
                await showError('no_answer');
            } finally {
                busy.set(null);
            }
        };
        // #endregion request

        const claim = (level: number, track: Track) => ask(`${track}:${level}`, () => volt.messages.request(messages.claim, { level, track }));

        const priceText = (price: Price) => volt.text('battlepass.price', { amount: price.amount.toLocaleString(), currency: volt.gameData.currency(price.currency).name });

        /**
         * Spending asks first. `busy` stays set while the dialog is open, so no second dialog, claim or purchase starts. After a yes,
         * the season must be the same and `refusal` must find nothing. Else the player sees why, and nothing is sent. `busy` is free
         * again only until `ask` takes it, and no click can come in between.
         */
        const confirmPurchase = async (what: string, options: ConfirmOptions, refusal: () => string | null) => {
            if (busy.get() !== null) return false;

            const seasonId = season.get()?.id;

            busy.set(what);

            try {
                if (!(await volt.dialogs.confirm({ ...options, confirmText: volt.text('battlepass.buy') }))) return false;

                const current = season.get();
                const error = current?.id !== seasonId || !isCurrentSeason(current, pass.get()) ? 'season_over' : refusal();

                if (error) await showError(error);

                return !error;
            } finally {
                busy.set(null);
            }
        };

        /** The request names the confirmed price, so the server part never takes another one. */
        const buyGoldPass = async (fromLockedCard = false) => {
            const price = season.get()?.goldPass;

            if (!price || busy.get() !== null) return;

            if (price.amount <= 0) {
                await volt.dialogs.alert({ title, message: volt.text('battlepass.gold.not_sold') });

                return;
            }

            const message = volt.text(fromLockedCard ? 'battlepass.gold.offer' : 'battlepass.gold.confirm', { price: priceText(price) });

            if (await confirmPurchase('gold-pass', { title: volt.text('battlepass.gold.title'), message }, () => (pass.get()?.goldPass ? 'already_active' : null)))
                await ask('gold-pass', () => volt.messages.request(messages.buyGoldPass, { price }));
        };

        /** Why the tier `level` is no longer for sale, or null. The owner can change the tiers while the dialog is open. */
        const levelRefusal = (level: number) => {
            const current = season.get();
            const state = pass.get();

            if (!current || !state) return 'season_over';
            if (state.level >= level) return 'already_reached';

            return tierForSale(current, state)?.level === level ? null : 'unknown_tier';
        };

        const buyLevel = async () => {
            const current = season.get();
            const state = pass.get();
            const price = current?.level;
            const tier = current && state ? tierForSale(current, state) : null;

            if (!price || price.amount <= 0 || !tier || busy.get() !== null) return;

            const level = tier.level;
            const message = volt.text('battlepass.level.confirm', { level, price: priceText(price) });

            if (await confirmPurchase('level', { title: volt.text('battlepass.level_up'), message }, () => levelRefusal(level)))
                await ask('level', () => volt.messages.request(messages.buyLevel, { level, price }));
        };

        // #region on
        volt.messages.on(messages.season, (body) => {
            season.set(body);
            showBadge();
        });

        volt.messages.on(messages.state, (body) => {
            const before = pass.get();
            const sameSeason = before?.seasonId === body.seasonId;

            pass.set(body);
            showBadge();

            if (sameSeason && body.goldPass && !before.goldPass)
                volt.notifications.bubble({ message: volt.text('battlepass.gold.received'), image: volt.asset('img/tier.png'), link: 'battlepass/open' });
            else if (sameSeason && body.level > before.level)
                volt.notifications.bubble({ message: volt.text('battlepass.tier_reached', { level: body.level }), image: volt.asset('img/tier.png'), link: 'battlepass/open' });
        });
        // #endregion on

        volt.windows.register('battlepass.main', () => (
            <PassWindow volt={volt} season={season} pass={pass} busy={busy} claim={claim} buyGoldPass={buyGoldPass} buyLevel={buyLevel} />
        ));
        volt.screen.add({ id: 'battlepass.purse', place: 'purse', component: () => <PurseBar volt={volt} season={season} pass={pass} /> });
        volt.links.register('battlepass/open', () => volt.windows.open('battlepass.main'));

        // `:battlepass-claim 2 gold` asks for a tier without the window, so a refusal of the server part can be seen.
        volt.chat.registerCommand(':battlepass-claim', (args) => {
            const level = Number(args[0]);

            if (Number.isInteger(level) && level > 0) return claim(level, args[1]?.toLowerCase() === 'gold' ? 'Gold' : 'Free');
        });
    }
});
