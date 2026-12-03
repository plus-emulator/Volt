import { definePlugin, Window } from 'volt-plugin-sdk';
import { type KudosState, messages } from './messages.gen';
import './style.css';

export default definePlugin({
    activate(volt) {
        const state = volt.store<KudosState | null>(null);

        // #region on
        volt.messages.on(messages.state, (body) => state.set(body));
        // #endregion on

        // #region request
        const give = async (to: number, player: string) => {
            try {
                const answer = await volt.messages.request(messages.give, { to });

                volt.notifications.bubble({ message: volt.text(`kudos.result.${answer.result}`, { player }) });
            } catch {
                volt.notifications.bubble({ message: volt.text('kudos.no_answer') });
            }
        };

        volt.messages.send(messages.wave, { times: 2 });
        // #endregion request

        volt.menus.add({ id: 'kudos.give', menu: 'user', label: 'kudos.give', onClick: (avatar) => give(avatar.userId, avatar.name) });
        volt.windows.register('kudos.main', () => {
            const current = state.use();

            return (
                <Window title={volt.text('kudos.title')} width={240}>
                    <div className="kudos-count">{volt.text('kudos.received', { count: current?.received ?? 0 })}</div>
                </Window>
            );
        });
    }
});
