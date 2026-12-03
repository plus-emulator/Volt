import type { PluginStore, VoltPluginApi } from 'volt-plugin-sdk';
import { TicketIcon } from './Icons';
import { isCurrentSeason, type PassState, type Season, tierProgress } from './pass';
import { XpBar } from './XpBar';

/** The small bar under the purse: the ticket of the player, the level and the progress to the next tier. A click opens the window. */
export const PurseBar = ({ volt, season: seasonStore, pass }: { volt: VoltPluginApi; season: PluginStore<Season | null>; pass: PluginStore<PassState | null> }) => {
    const season = seasonStore.use();
    const state = pass.use();

    if (!season || !isCurrentSeason(season, state)) return null;

    const progress = tierProgress(season, state.xp);

    return (
        <button type="button" className="battlepass-purse" data-gold={state.goldPass || undefined} title={volt.text('battlepass.title')} onClick={() => volt.windows.open('battlepass.main')}>
            <TicketIcon />
            <div className="battlepass-purse__level">{volt.text('battlepass.purse', { level: state.level })}</div>
            <div className="battlepass-purse__bar">
                <XpBar value={progress.value} max={progress.max} />
            </div>
        </button>
    );
};
